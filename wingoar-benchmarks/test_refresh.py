"""Offline unit tests for the public, source-validated WingOar benchmarks."""
from __future__ import annotations

import csv
import datetime as dt
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import refresh


REVISION = "bf6addde0b32980a85cd93a08068f87fd5c464ff"
NEXT_REVISION = "4" * 40
TODAY = dt.date(2027, 11, 1)


def baseline_rows() -> list[dict[str, str]]:
    """Compact valid CSV fixture with the existing 58-cell shape."""
    rows = []
    for table, (_, segments, metrics) in refresh.GROUPS.items():
        for segment in segments:
            for metric in metrics:
                label, unit = next(
                    (label, unit)
                    for (label, unit), mapped in refresh.METRICS.items()
                    if mapped == metric
                )
                rows.append(
                    {
                        "table": table,
                        "segment": segment,
                        "metric": label,
                        "unit": unit,
                        "p25": "1",
                        "median": "2",
                        "p75": "3",
                        "window": "2025-11 to 2026-10",
                        "note": "",
                    }
                )
    return rows


def encode(rows: list[dict[str, str]]) -> bytes:
    stream = io.StringIO(newline="")
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
    return stream.getvalue().encode()


class BenchmarkRefreshTests(unittest.TestCase):
    def test_real_baseline_benchmark_has_58_metrics(self):
        record = refresh.load_existing()
        self.assertIsNotNone(record)
        assert record
        self.assertEqual(record["schema"], 1)
        self.assertIsInstance(record["revision"], str)
        self.assertGreaterEqual(record["rowCount"], 58)
        refresh.parse_window(record["window"])
        self.assertEqual(sum(len(metrics) for group in record["data"].values()
                             for metrics in group.values()), 58)
        self.assertFalse(refresh.changed(record, dict(record, revision=NEXT_REVISION)))

    def test_future_completed_twelve_month_window_and_extra_rows(self):
        rows = baseline_rows()
        rows = [{**row, "window": "2026-11 to 2027-10"} for row in rows]
        # Future unrelated comparisons and unknown source rows do not invalidate
        # a fully populated twelve-month reporting window.
        rows += [
            {**rows[0], "segment": "Other audience", "window": "2025-01 to 2025-12"},
            {**rows[1], "table": "Other table", "window": "2026-01-05 to 2026-01-09"},
        ]
        current = refresh.make_record(NEXT_REVISION, encode(rows), today=TODAY)
        self.assertEqual(current["window"], "2026-11 to 2027-10")
        self.assertEqual(current["rowCount"], 60)
        self.assertEqual(sum(len(metrics) for group in current["data"].values()
                             for metrics in group.values()), 58)
        previous = refresh.make_record(REVISION, encode(baseline_rows()), today=TODAY)
        self.assertTrue(refresh.changed(previous, current))

    def test_source_with_old_and_latest_complete_periods_uses_latest(self):
        old = baseline_rows()
        newer = [{**row, "window": "2026-11 to 2027-10"} for row in old]
        record = refresh.make_record(
            NEXT_REVISION, encode(old + newer), today=TODAY
        )
        self.assertEqual(record["window"], "2026-11 to 2027-10")
        self.assertEqual(record["rowCount"], 116)

    def test_same_window_correction_updates_only_real_values(self):
        rows = baseline_rows()
        old = refresh.make_record(REVISION, encode(rows), today=TODAY)
        rows[0] = {**rows[0], "median": "2.25"}
        current = refresh.make_record(NEXT_REVISION, encode(rows), today=TODAY)
        self.assertTrue(refresh.changed(old, current))
        self.assertEqual(current["data"]["campaign"]["All campaigns"]["cpc"][1], 2.25)

    def test_revision_and_unrelated_rows_do_not_cause_churn(self):
        rows = baseline_rows()
        rows += [{**rows[0], "table": "Unrelated", "window": "2025-01 to 2025-12"}]
        old = refresh.make_record(REVISION, encode(baseline_rows()), today=TODAY)
        same_values_different_revision = refresh.make_record(NEXT_REVISION, encode(rows), today=TODAY)
        self.assertFalse(refresh.changed(old, same_values_different_revision))
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "benchmarks.json"
            refresh.write_atomic(old, path)
            original = path.read_bytes()
            with patch.object(refresh, "fetch_csv",
                              return_value=(NEXT_REVISION, encode(rows))):
                self.assertFalse(refresh.refresh(path=path))
            self.assertEqual(path.read_bytes(), original)

    def test_malformed_rows_mixed_period_and_future_period_rejected(self):
        cases = []
        rows = baseline_rows()
        rows.pop()
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "window": "2026-11 to 2027-10"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "window": "2026-12 to 2027-11"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "median": "NaN"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "median": "-1"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "median": "0"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "median": "bad"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "unit": "EUR"}
        cases.append(rows)
        rows = baseline_rows()
        rows.append(rows[0].copy())
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "p25": "4"}
        cases.append(rows)
        rows = baseline_rows()
        index = next(i for i, row in enumerate(rows)
                     if row["metric"] == "Conversion rate (purchases per click)")
        rows[index] = {**rows[index], "p25": "101", "median": "102", "p75": "103"}
        cases.append(rows)
        rows = baseline_rows()
        rows[0] = {**rows[0], "window": "2026-01 to 2026-09"}
        cases.append(rows)
        for rows in cases:
            with self.subTest(rows=len(rows), first=rows[0]):
                with self.assertRaises(ValueError):
                    refresh.make_record(NEXT_REVISION, encode(rows), today=TODAY)

    def test_failed_refresh_keeps_last_known_good_file(self):
        old = refresh.load_existing()
        assert old
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "benchmarks.json"
            refresh.write_atomic(old, path)
            before = path.read_bytes()
            with patch.object(refresh, "fetch_csv", return_value=(NEXT_REVISION, b"not a CSV")):
                with self.assertRaises(ValueError):
                    refresh.refresh(path=path)
            self.assertEqual(path.read_bytes(), before)

    def test_older_window_is_never_published(self):
        old = refresh.load_existing()
        assert old
        # A valid old window is rejected before comparing changed values.
        data = json.loads(json.dumps(old["data"]))
        window = "2024-11 to 2025-10"
        record = {**old, "window": window, "data": data}
        with self.assertRaisesRegex(ValueError, "Refusing to revert"):
            refresh.changed(old, record)

    def test_no_unfinished_windows(self):
        rows = baseline_rows()
        rows = [{**row, "window": "2026-11 to 2027-10"} for row in rows]
        with self.assertRaisesRegex(ValueError, "has not ended"):
            refresh.make_record(NEXT_REVISION, encode(rows), today=dt.date(2027, 10, 31))


if __name__ == "__main__":
    unittest.main(verbosity=2)
