"""Download, validate and atomically refresh WingOar's public Ads benchmark.

This job reads one public Hugging Face dataset and has no access to ad accounts.
It has no dependencies outside the Python standard library.
"""
from __future__ import annotations

import csv
import datetime as dt
import io
import json
import math
import os
import re
import sys
import tempfile
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

OWNER = "DigitalDarts"
REPOSITORY = "ecommerce-google-ads-benchmarks"
API = f"https://huggingface.co/api/datasets/{OWNER}/{REPOSITORY}/revision/main"
CSV_URL = (
    f"https://huggingface.co/datasets/{OWNER}/{REPOSITORY}/resolve/"
    "{revision}/benchmarks.csv"
)
MAX_BYTES = 2_000_000
TIMEOUT = 20
RETRIES = 2

# Names and ordering are part of the existing AdBench.js consumer contract.
GROUPS = {
    "1. By campaign type": (
        "campaign",
        ("All campaigns", "Search", "Shopping", "Performance Max", "Demand Gen"),
        ("cpc", "cpa", "cvr", "roas", "ctr", "aov"),
    ),
    "2. By monthly spend": (
        "budget",
        ("Under US$5k a month", "US$5k a month and over"),
        ("cpc", "cvr", "roas"),
    ),
    "8. By device": ("device", ("Mobile", "Desktop"), ("cpc", "cvr", "roas")),
    "9. By order value": (
        "order",
        ("Orders under US$100", "Orders of US$100 and over"),
        ("cpc", "cpa", "cvr", "roas"),
    ),
    "10. Search: brand and non-brand": (
        "brand",
        ("Brand Search", "Non-brand Search"),
        ("cpc", "cvr", "roas", "ctr"),
    ),
}
METRICS = {
    ("Cost per click", "USD"): "cpc",
    ("Cost per purchase", "USD"): "cpa",
    ("Conversion rate (purchases per click)", "%"): "cvr",
    ("ROAS (Google-reported purchase value per $1 of spend)", "x"): "roas",
    ("Click-through rate", "%"): "ctr",
    ("Average order value", "USD"): "aov",
}
PERCENT_METRICS = {"cvr", "ctr"}
WINDOW_RE = re.compile(r"(\d{4})-(\d{2}) to (\d{4})-(\d{2})\Z")
SHA_RE = re.compile(r"[0-9a-f]{40}\Z")
EXPECTED_SCHEMA = 1
OUTPUT = Path(__file__).with_name("benchmarks.json")


def _get(url: str, *, maximum: int = MAX_BYTES) -> bytes:
    """Bounded GET with a small retry budget for transient public-source errors."""
    last: Exception | None = None
    for attempt in range(RETRIES + 1):
        try:
            request = Request(
                url,
                headers={
                    "Accept": "application/json,text/csv,*/*",
                    "User-Agent": "WingOar public benchmark refresh/1.0",
                },
            )
            with urlopen(request, timeout=TIMEOUT) as response:
                declared = response.headers.get("Content-Length")
                if declared and int(declared) > maximum:
                    raise ValueError(f"Response exceeds {maximum} bytes")
                body = response.read(maximum + 1)
            if len(body) > maximum:
                raise ValueError(f"Response exceeds {maximum} bytes")
            if not body:
                raise ValueError("Empty response")
            return body
        except (HTTPError, URLError, TimeoutError, OSError, ValueError) as exc:
            # A permanent HTTP error and a malformed-size response will not heal on retry.
            last = exc
            if isinstance(exc, HTTPError) and exc.code not in (408, 425, 429, 500, 502, 503, 504):
                break
            if isinstance(exc, ValueError) and "exceeds" in str(exc):
                break
            if attempt < RETRIES:
                time.sleep(0.2 * (attempt + 1))
    raise ValueError(f"Source request failed after {RETRIES + 1} attempts: {last}") from last


def fetch_csv() -> tuple[str, bytes]:
    """Resolve main to an immutable 40-character commit before reading its CSV."""
    try:
        response = json.loads(_get(API, maximum=128_000).decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError("Invalid Hugging Face revision response") from exc
    revision = response.get("sha") if isinstance(response, dict) else None
    if not isinstance(revision, str) or not SHA_RE.fullmatch(revision):
        raise ValueError("Hugging Face did not return a full commit SHA")
    return revision, _get(CSV_URL.format(revision=revision))


def parse_window(value: str) -> tuple[tuple[int, int], tuple[int, int]]:
    match = WINDOW_RE.fullmatch(value)
    if not match:
        raise ValueError(f"Unsupported reporting window: {value!r}")
    sy, sm, ey, em = map(int, match.groups())
    try:
        dt.date(sy, sm, 1)
        dt.date(ey, em, 1)
    except ValueError as exc:
        raise ValueError(f"Invalid reporting month: {value!r}") from exc
    # This public dataset reports year-long windows. A shorter or overlapping
    # window would make its medians incomparable with the previous benchmark.
    if ey * 12 + em - (sy * 12 + sm) != 11:
        raise ValueError(f"Reporting window must contain twelve months: {value!r}")
    return (sy, sm), (ey, em)


def _window_is_complete(window: str, today: dt.date) -> bool:
    _, (_, month) = parse_window(window)
    # Compare the last month end to today's date without locale or time zone ambiguity.
    match = WINDOW_RE.fullmatch(window)
    assert match
    year = int(match.group(3))
    if month == 12:
        next_month = dt.date(year + 1, 1, 1)
    else:
        next_month = dt.date(year, month + 1, 1)
    return next_month <= today


def _field(row: dict[str, str], name: str) -> str:
    value = row.get(name)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Missing CSV field {name!r}")
    return value.strip()


def _percentile(row: dict[str, str], name: str, *, required: bool) -> float | None:
    text = row.get(name, "").strip()
    if not text:
        if required:
            raise ValueError(f"Missing {name} value")
        return None
    try:
        value = float(text)
    except ValueError as exc:
        raise ValueError(f"Invalid {name} value {text!r}") from exc
    if not math.isfinite(value) or value < 0:
        raise ValueError(f"Invalid {name} value {text!r}")
    return value


def transform(
    rows: list[dict[str, str]], *, today: dt.date | None = None
) -> tuple[str, dict]:
    """Select and validate exactly the 58 published medians and quartile ranges."""
    today = today or dt.datetime.now(dt.timezone.utc).date()
    if not rows or len(rows) > 10_000:
        raise ValueError("Unexpected CSV row count")

    # Extra source rows are expected. Filter only the 58 explicitly published
    # table/segment/metric tuples, preserving the established JSON key order.
    selected: dict[tuple[str, str, str, str], list[dict[str, str]]] = {}
    periods: set[str] = set()
    for table, (group, segments, metric_keys) in GROUPS.items():
        segments_by_label = set(segments)
        for row in rows:
            if row.get("table") != table or row.get("segment") not in segments_by_label:
                continue
            metric = row.get("metric", "").strip()
            unit = row.get("unit", "").strip()
            if (metric, unit) not in METRICS:
                # Public CSVs may carry extra currencies for the same segment.
                # Select the project's expected USD/%/x row below. If that
                # row is absent, the required metric check rejects the source.
                continue
            key = METRICS[(metric, unit)]
            if key not in metric_keys:
                # A known metric from an unrelated extra source row is ignored.
                continue
            window = _field(row, "window")
            parse_window(window)
            periods.add(window)
            selected.setdefault((window, table, row["segment"], key), []).append(row)

    if not periods:
        raise ValueError("The source contains no selected benchmark rows")

    # A release may retain one or more historic annual snapshots alongside
    # the current one. Each included period must be complete before the
    # newest period can be selected.
    completed: list[tuple[tuple[int, int], str, dict]] = []
    for window in sorted(periods):
        start, _ = parse_window(window)
        if not _window_is_complete(window, today):
            raise ValueError(f"Reporting window has not ended: {window}")

        data: dict = {}
        expected = 0
        for table, (group, segments, metrics) in GROUPS.items():
            data[group] = {}
            for segment in segments:
                values: dict = {}
                for key in metrics:
                    expected += 1
                    choices = selected.get((window, table, segment, key), [])
                    if len(choices) != 1:
                        raise ValueError(
                            f"Expected one {window} {table}/{segment}/{key} row, "
                            f"found {len(choices)}"
                        )
                    row = choices[0]
                    p25 = _percentile(row, "p25", required=False)
                    median = _percentile(row, "median", required=True)
                    p75 = _percentile(row, "p75", required=False)
                    if median <= 0:
                        raise ValueError(f"Median must be greater than zero for {segment}/{key}")
                    if (p25 is None) != (p75 is None):
                        raise ValueError(f"Incomplete percentile range for {segment}/{key}")
                    if p25 is not None and not (p25 <= median <= p75):
                        raise ValueError(f"Out-of-order percentiles for {segment}/{key}")
                    if key in PERCENT_METRICS and any(
                        value is not None and value > 100 for value in (p25, median, p75)
                    ):
                        raise ValueError(f"Percentage exceeds 100 for {segment}/{key}")
                    values[key] = [p25, median, p75]
                data[group][segment] = values
        if expected != 58:
            raise AssertionError(f"Internal metric map changed: expected 58, got {expected}")
        completed.append((start, window, data))

    _, window, data = max(completed, key=lambda item: item[0])
    return window, data


def load_existing(path: Path = OUTPUT) -> dict | None:
    if not path.exists():
        return None
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise ValueError(f"Cannot read the current benchmark file: {path.name}") from exc
    validate_record(value)
    return value


def validate_record(value: object, *, today: dt.date | None = None) -> None:
    if not isinstance(value, dict) or value.get("schema") != EXPECTED_SCHEMA:
        raise ValueError("Invalid benchmark record schema")
    if not isinstance(value.get("revision"), str) or not SHA_RE.fullmatch(value["revision"]):
        raise ValueError("Invalid benchmark record revision")
    if value.get("source") != CSV_URL.format(revision=value["revision"]):
        raise ValueError("Invalid benchmark record source")
    if not isinstance(value.get("rowCount"), int) or value["rowCount"] < 58:
        raise ValueError("Invalid benchmark source row count")
    window, data = transform(_as_rows(value.get("window"), value.get("data")), today=today)
    if (window, data) != (value["window"], value["data"]):
        raise ValueError("Stored benchmark payload is not canonical")


def _as_rows(window: object, data: object) -> list[dict[str, str]]:
    """Build the canonical metric rows from persisted JSON for structural checks."""
    if not isinstance(window, str) or not isinstance(data, dict):
        raise ValueError("Invalid stored benchmark data")
    rows: list[dict[str, str]] = []
    try:
        for table, (group, segments, metrics) in GROUPS.items():
            output = data[group]
            if not isinstance(output, dict) or tuple(output) != segments:
                raise ValueError(f"Invalid stored segment order for {group}")
            for segment in segments:
                values = output[segment]
                if not isinstance(values, dict) or tuple(values) != metrics:
                    raise ValueError(f"Invalid stored metric order for {segment}")
                for metric, unit in (
                    (key, next(unit for (label, unit), mapped in METRICS.items() if mapped == key))
                    for key in metrics
                ):
                    triple = values[metric]
                    if not isinstance(triple, list) or len(triple) != 3:
                        raise ValueError(f"Invalid percentile tuple for {segment}/{metric}")
                    rows.append(
                        {
                            "table": table,
                            "segment": segment,
                            "metric": next(
                                name for (name, mapped_unit), mapped in METRICS.items()
                                if mapped == metric and mapped_unit == unit
                            ),
                            "unit": unit,
                            "p25": "" if triple[0] is None else str(triple[0]),
                            "median": str(triple[1]) if triple[1] is not None else "",
                            "p75": "" if triple[2] is None else str(triple[2]),
                            "window": window,
                        }
                    )
    except (KeyError, TypeError, StopIteration) as exc:
        raise ValueError("Invalid stored benchmark keys") from exc
    return rows


def make_record(revision: str, body: bytes, *, today: dt.date | None = None) -> dict:
    if not SHA_RE.fullmatch(revision):
        raise ValueError("Invalid source commit SHA")
    try:
        text = body.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text, newline=""))
        required = {"table", "segment", "metric", "unit", "p25", "median", "p75", "window"}
        if not reader.fieldnames or len(set(reader.fieldnames)) != len(reader.fieldnames):
            raise ValueError("Missing or duplicate CSV header")
        if not required.issubset(reader.fieldnames):
            raise ValueError(f"CSV is missing columns: {sorted(required-set(reader.fieldnames))}")
        rows = list(reader)
    except (UnicodeError, csv.Error) as exc:
        raise ValueError("Invalid benchmark CSV") from exc
    if not rows or len(rows) > 10_000:
        raise ValueError("Unexpected CSV row count")
    if any(None in row or any(v is None for v in row.values()) for row in rows):
        raise ValueError("Malformed or truncated CSV row")
    window, data = transform(rows, today=today)
    return {
        "schema": EXPECTED_SCHEMA,
        "window": window,
        "revision": revision,
        "rowCount": len(rows),
        "source": CSV_URL.format(revision=revision),
        "data": data,
    }


def changed(old: dict | None, new: dict) -> bool:
    """Only publish an actual new reporting period or changed selected values."""
    if old is None:
        return True
    validate_record(old)
    old_start, _ = parse_window(old["window"])
    new_start, _ = parse_window(new["window"])
    if new_start < old_start:
        raise ValueError(f"Refusing to revert {old['window']} to {new['window']}")
    if new_start == old_start and old["window"] != new["window"]:
        raise ValueError("Refusing a changed reporting interval with the same start month")
    return old["window"] != new["window"] or old["data"] != new["data"]


def write_atomic(value: dict, path: Path = OUTPUT) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as handle:
            json.dump(value, handle, ensure_ascii=False, allow_nan=False, indent=2)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(name, path)
    finally:
        try:
            os.unlink(name)
        except FileNotFoundError:
            pass


def refresh(*, path: Path = OUTPUT) -> bool:
    old = load_existing(path)
    revision, body = fetch_csv()
    new = make_record(revision, body)
    if old is not None:
        validate_record(old)
        # A newer Git commit with the same complete window and 58 selected
        # metrics may contain prose or unrelated row changes. Avoid churn.
        if not changed(old, new):
            print(
                f"No benchmark value change ({new['window']}, {new['rowCount']} source rows)."
            )
            return False
    write_atomic(new, path)
    print(
        f"Updated Google Ads benchmarks: {new['window']}, "
        f"{new['rowCount']} source rows, 58 checked metrics, revision {revision}."
    )
    return True


if __name__ == "__main__":
    try:
        refresh()
    except Exception as exc:
        print(f"Benchmark refresh failed. Previous validated data is unchanged. {exc}", file=sys.stderr)
        raise SystemExit(1)
