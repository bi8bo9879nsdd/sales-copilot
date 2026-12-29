# WingOar Google Ads benchmarks

WingOar uses 58 aggregate Google Ads metrics across five breakdowns. The public data comes from [Joshua Uebergang, Digital Darts](https://huggingface.co/datasets/DigitalDarts/ecommerce-google-ads-benchmarks) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [original study](https://doi.org/10.17632/2y23vdmsng.1) describes the merchant sample. The values are grouped into P25, median and P75 arrays. Nulls indicate unavailable quartiles. These are store-level summaries and contain no advertising accounts, customer data or imported reports.

[Daily checks](https://github.com/bi8bo9879nsdd/sales-copilot/actions/workflows/wingoar-ads.yml) are scheduled for 07:23 Asia/Shanghai, subject to runner availability. Each check resolves the source revision, validates the CSV and rejects incomplete periods, missing cells, wrong units and rollbacks. The published JSON changes only for a new complete window or corrected benchmark values. Website visitors see the reporting window. It is independent of the check date.

A separate monthly verification record identifies the first successful source check of the month, even in months with no new report. Each daily result is available in Actions. A failed check leaves the prior snapshot intact.

Run `python3 -B -m unittest discover -v` in this directory for offline tests, then `python3 -B refresh.py` to check the source. A changed upstream format requires manual review before updating the mapping.
