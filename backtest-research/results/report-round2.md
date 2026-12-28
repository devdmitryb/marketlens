# MarketLens research backtest, round 2

Data 2018-01-02 to 2026-12-24; signals from 2019-01-01. Sample seed 20260101, holdout seed 20270101. Cost 0.2% per round trip. No stops.

## Result

**11 variants were tried. 1 passed on the first sample, 0 of those 1 passed again on the holdout.**

**No variant is confirmed.**

Pass needs all of: **a)** portfolio return per year above SPY in 2019-2023 and in 2024-2026; **b)** worst drawdown over 2019-2026 no more than 10 points worse than SPY's; **c)** above at least 95% of its random runs on both mean excess per trade over SPY and portfolio return per year (full period). Variant 11 has a) and b) only.

### First sample

| Variant | Trades | Per year 2019-2023 | Per year 2024-2026 | Worst drawdown | Winners | Random beaten: excess per trade | Random beaten: return per year | a | b | c | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| SPY buy and hold | - | 13.75% | 16.05% | -34.10% | - | - | - | - | - | - | - |
| 1. TREND market filter | 605 | 2.14% | 11.25% | -43.61% | 34% | 96% | 100% | no | yes | yes | FAIL |
| 2. TREND large | 254 | 5.74% | 26.79% | -49.75% | 38% | 58% | 72% | no | no | no | FAIL |
| 3. TREND no biotech | 509 | 12.15% | 27.23% | -41.79% | 37% | 99% | 98% | no | yes | yes | FAIL |
| 4. TREND smooth | 557 | 17.48% | 19.61% | -38.02% | 39% | 98% | 100% | yes | yes | yes | **PASS** |
| 5. TREND top 20 | 641 | 16.64% | 29.86% | -45.69% | 49% | 99% | 100% | yes | no | yes | FAIL |
| 6. TREND profitable | 305 | 12.36% | 26.16% | -42.58% | 36% | 94% | 96% | no | yes | no | FAIL |
| 7. TREND plus earnings | 305 | 9.93% | 25.74% | -45.04% | 38% | 95% | 94% | no | no | no | FAIL |
| 8. PULLBACK | 1316 | 24.18% | 34.98% | -50.64% | 45% | 100% | 100% | yes | no | yes | FAIL |
| 9. BIG SURPRISE | 469 | 6.66% | 6.71% | -47.02% | 54% | 25% | 19% | no | no | no | FAIL |
| 10. INSIDERS | 401 | 26.81% | 28.46% | -56.68% | 57% | 100% | 100% | yes | no | yes | FAIL |
| 11. SPY TIMING | 9 | 5.21% | 9.85% | -26.41% | 67% | - | - | no | yes | - | FAIL |

### Holdout (800 other symbols, only the variants that passed)

| Variant | Trades | Per year 2019-2023 | Per year 2024-2026 | Worst drawdown | Winners | Random beaten: excess per trade | Random beaten: return per year | a | b | c | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| SPY buy and hold | - | 13.75% | 16.05% | -34.10% | - | - | - | - | - | - | - |
| 4. TREND smooth | 548 | 14.35% | 9.42% | -40.15% | 36% | 100% | 98% | no | yes | yes | FAIL |

### In words (first sample)

- **1. TREND market filter** does NOT beat SPY in either period.
- **2. TREND large** does NOT beat SPY in 2019-2023; drawdown -49.75% is too deep; not better than 95% of random runs on both measures.
- **3. TREND no biotech** does NOT beat SPY in 2019-2023.
- **4. TREND smooth** beats SPY in both periods.
- **5. TREND top 20** beats SPY in both periods; drawdown -45.69% is too deep.
- **6. TREND profitable** does NOT beat SPY in 2019-2023; not better than 95% of random runs on both measures.
- **7. TREND plus earnings** does NOT beat SPY in 2019-2023; drawdown -45.04% is too deep; not better than 95% of random runs on both measures.
- **8. PULLBACK** beats SPY in both periods; drawdown -50.64% is too deep.
- **9. BIG SURPRISE** does NOT beat SPY in either period; drawdown -47.02% is too deep; not better than 95% of random runs on both measures.
- **10. INSIDERS** beats SPY in both periods; drawdown -56.68% is too deep.
- **11. SPY TIMING** does NOT beat SPY in either period.

### In words (holdout)

- **4. TREND smooth** does NOT beat SPY in 2024-2026: not confirmed.

<!-- round2b begin -->
## Round 2b: variants 5, 8 and 10 with a relaxed drawdown limit

**Criterion b) was relaxed after the first-sample results were seen and before any holdout result existed for these variants.** For variants 5, 8, 10 only, b) is now "worst drawdown not below -60%" instead of "no more than 10 points worse than SPY". a) and c) are unchanged.

**Confirmed on the holdout: none.**

On the first sample b) no longer tells anything: the new limit was chosen knowing these drawdowns. The tables and verdicts above are under the original rules.

### First sample

| Variant | Trades | Per year 2019-2023 | Per year 2024-2026 | Worst drawdown | Longest peak-to-peak | Random beaten: excess per trade | Random beaten: return per year | Excess per trade without best 1% | a | b (-60%) | c | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SPY buy and hold | - | 13.75% | 16.05% | -34.10% | 24.5 months (2022-01-03 to 2024-01-19) | - | - | - | - | - | - | - |
| 5. TREND top 20 | 641 | 16.64% | 29.86% | -45.69% | 47.4 months (2021-02-09 to 2025-01-22) | 99% | 100% | -1.26% | yes | yes | yes | **PASS** |
| 8. PULLBACK | 1316 | 24.18% | 34.98% | -50.64% | 45.3 months (2021-02-17 to 2024-11-27) | 100% | 100% | -0.46% | yes | yes | yes | **PASS** |
| 10. INSIDERS | 401 | 26.81% | 28.46% | -56.68% | 34.3 months (2021-02-16 to 2023-12-26) | 100% | 100% | 0.31% | yes | yes | yes | **PASS** |

### Holdout

| Variant | Trades | Per year 2019-2023 | Per year 2024-2026 | Worst drawdown | Longest peak-to-peak | Random beaten: excess per trade | Random beaten: return per year | Excess per trade without best 1% | a | b (-60%) | c | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SPY buy and hold | - | 13.75% | 16.05% | -34.10% | 24.5 months (2022-01-03 to 2024-01-19) | - | - | - | - | - | - | - |
| 5. TREND top 20 | 645 | 14.59% | 7.42% | -51.21% | 56.0 months (2021-02-08 to 2025-10-09) | 98% | 91% | -2.76% | no | yes | no | FAIL |
| 8. PULLBACK | 1206 | 12.66% | 11.08% | -54.70% | 59.1 months (2021-02-10 to 2026-01-13) | 89% | 93% | -1.74% | no | yes | no | FAIL |
| 10. INSIDERS | 427 | 3.00% | 7.27% | -50.23% | 49.5 months (2021-06-08 to 2025-07-23) | 11% | 23% | -7.23% | no | yes | no | FAIL |

"Longest peak-to-peak" is the longest time the portfolio stayed below a previous high, in calendar time. The holdout has other symbols but the same years, so it does not test a different market.

- First sample, trades open across a suspect price move (above 5x or below 0.2x overnight): none.
- Holdout, trades open across a suspect price move (above 5x or below 0.2x overnight): 5: KYNB 2023-06-02 to 2023-07-05, return -85.46%; 5: RZLT 2025-12-02 to 2026-01-05, return -76.73%; 8: RZLT 2025-12-03 to 2026-01-02, return -76.14%; 10: ACRS 2023-09-11 to 2024-03-11, return -83.55%.
- Look-ahead test on both samples: all identical.
- Trades of this run are in trades-round2b.csv.
<!-- round2b end -->

## How to read this

- 11 variants were tested against the same history. With that many tries, one can pass by luck; the 95% test is per variant and does not correct for this.
- Most variants are changes to TREND, which was chosen for round 2 after seeing round 1 on these same symbols and years. The first sample is therefore not independent evidence for them.
- The holdout has different symbols but the same years and market. It tests dependence on particular stocks, not whether the rule will work in a different period.
- Survivorship bias remains in this universe and likely flatters results against SPY.
- **Few trades carry the results (first sample).** Without its best 1% of trades, mean excess per trade stays above zero for 1 of 11 variants: 10. INSIDERS.
- **Few trades carry the results (holdout).** Without its best 1% of trades, mean excess per trade stays above zero for 0 of 1 variants.

## Data problems

- **Income statements without a real publication date (variant 6).** 2233 of 22162 quarterly rows (10%), across 320 of 748 symbols, give an accepted date on or before the last day of their own quarter. They are treated as public 90 days after quarter end. 14 of the 305 variant-6 entries used at least one such row among their four quarters.
- **Insider purchases (variant 10).** FMP's purchase code also covers private purchases. Related filers often report the same trade; identical date, size and price count as one insider. Only original Form 4 filings are used.
- **Suspect prices (first sample).** 49 overnight moves above 5x or below 0.2x in 18 symbols, some of them repeated up-and-down moves that look like bad data. They are kept. No variant trade was open across one. They can still enter the momentum ranking and the random control.
- **Suspect prices (holdout).** 97 overnight moves above 5x or below 0.2x in 23 symbols, some of them repeated up-and-down moves that look like bad data. They are kept. Trades open across one: 4: RZLT 2025-12-02 to 2026-01-05, return -76.73%. They can still enter the momentum ranking and the random control.
- Reverse mergers cannot be told apart from renames in the data. Only those spotted by hand in the first sample are excluded (GRYP).

## Rules as applied

- Signal at the close, entry at the next open. Eligibility on each date: 30-day average dollar volume over $5M and close over $1, from as-traded prices.
- 1: no entries when SPY is below its 200-day average at the monthly check, and every position is sold then.
- 2, 3: the ranking itself uses only the narrower universe. In 2, a holding that drops under $50M is not forced out.
- 4: momentum divided by the standard deviation of the 231 daily returns in the same window.
- 5: the 20 highest momentum among stocks above their 200-day average; holdings that stay are not re-traded.
- 6, 7: filters on the normal TREND picks at entry; exits are TREND's. 6 needs four quarters spanning at most 300 days, the newest ending at most 200 days earlier.
- 8: momentum ranked every day; five-day change of -7% or worse.
- 10: two or more distinct insiders among filings of the previous 30 calendar days; entry after the first session that follows the filing date.
- 11: checked on the last session of each month, traded at the next open, 0.2% per round trip, 0% while in cash.
- Check on the shared code: with no options it reproduces round-1 TREND exactly (549 trades).

## Universe

| Item | First sample | Holdout |
|---|---|---|
| Screener rows, NYSE + NASDAQ | 8925 | 8925 |
| After cleaning | 6841 | 6841 |
| Sampled | 800 | 800 |
| Active with data | 454 | 453 |
| Delisted with data | 294 | 287 |
| No price data since 2018 | 29 | 33 |
| Excluded: possible reused ticker | 23 | 27 |
| Kept with a ticker change inside the history | 130 | 106 |
| Skipped at profile (ADR, fund, non-US); not part of the sample | 5 | 3 |
| No grades since 2018 | 221 | 214 |
| No reported earnings since 2018 | 86 | 87 |

## First sample: trades

### All

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 605 | 34.05% | 3.72% | -7.44% | 2.40% | 1.33% |
| 2. TREND large | 254 | 37.80% | 4.84% | -7.73% | 5.79% | -0.95% |
| 3. TREND no biotech | 509 | 36.74% | 8.76% | -7.40% | 5.68% | 3.08% |
| 4. TREND smooth | 557 | 39.50% | 8.93% | -5.21% | 5.70% | 3.24% |
| 5. TREND top 20 | 641 | 48.52% | 7.20% | -0.30% | 3.45% | 3.75% |
| 6. TREND profitable | 305 | 36.07% | 6.75% | -6.57% | 4.92% | 1.83% |
| 7. TREND plus earnings | 305 | 38.03% | 6.41% | -6.66% | 5.00% | 1.41% |
| 8. PULLBACK | 1316 | 45.44% | 1.97% | -1.72% | 0.96% | 1.02% |
| 9. BIG SURPRISE | 469 | 53.94% | 1.89% | 1.05% | 2.88% | -0.99% |
| 10. INSIDERS | 401 | 56.61% | 13.48% | 3.89% | 8.80% | 4.68% |
| 11. SPY TIMING | 9 | 66.67% | 7.12% | 1.78% | 7.32% | -0.20% |

### 2019-2023

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 373 | 34.32% | 3.01% | -6.88% | 2.44% | 0.57% |
| 2. TREND large | 159 | 36.48% | 1.10% | -8.01% | 5.57% | -4.48% |
| 3. TREND no biotech | 328 | 36.59% | 7.32% | -7.61% | 5.87% | 1.45% |
| 4. TREND smooth | 356 | 40.73% | 6.15% | -5.13% | 5.49% | 0.67% |
| 5. TREND top 20 | 423 | 49.41% | 3.70% | -0.35% | 3.22% | 0.48% |
| 6. TREND profitable | 219 | 34.70% | 4.16% | -7.05% | 4.75% | -0.59% |
| 7. TREND plus earnings | 190 | 38.95% | 4.75% | -6.50% | 5.16% | -0.41% |
| 8. PULLBACK | 727 | 44.29% | 1.02% | -2.34% | 0.81% | 0.21% |
| 9. BIG SURPRISE | 301 | 54.15% | 1.64% | 1.23% | 2.78% | -1.14% |
| 10. INSIDERS | 251 | 54.18% | 13.08% | 2.45% | 9.80% | 3.28% |
| 11. SPY TIMING | 7 | 57.14% | 7.32% | 0.32% | 7.52% | -0.20% |

### 2024-2026

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 232 | 33.62% | 4.86% | -9.00% | 2.32% | 2.53% |
| 2. TREND large | 95 | 40.00% | 11.12% | -7.04% | 6.16% | 4.95% |
| 3. TREND no biotech | 181 | 37.02% | 11.35% | -6.88% | 5.34% | 6.02% |
| 4. TREND smooth | 201 | 37.31% | 13.86% | -5.81% | 6.07% | 7.80% |
| 5. TREND top 20 | 218 | 46.79% | 14.00% | -0.27% | 3.91% | 10.09% |
| 6. TREND profitable | 86 | 39.53% | 13.32% | -3.93% | 5.36% | 7.96% |
| 7. TREND plus earnings | 115 | 36.52% | 9.16% | -7.57% | 4.73% | 4.43% |
| 8. PULLBACK | 589 | 46.86% | 3.15% | -0.94% | 1.14% | 2.01% |
| 9. BIG SURPRISE | 168 | 53.57% | 2.35% | 0.68% | 3.06% | -0.71% |
| 10. INSIDERS | 150 | 60.67% | 14.14% | 5.33% | 7.12% | 7.02% |
| 11. SPY TIMING | 2 | 100.00% | 6.42% | 6.42% | 6.62% | -0.20% |

### 2019

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 75 | 25.33% | -5.67% | -7.49% | -3.44% | -2.24% |
| 2. TREND large | 26 | 34.62% | -5.07% | -7.77% | 0.76% | -5.83% |
| 3. TREND no biotech | 63 | 28.57% | -7.92% | -11.29% | 0.68% | -8.60% |
| 4. TREND smooth | 62 | 40.32% | -1.81% | -5.49% | 1.71% | -3.52% |
| 5. TREND top 20 | 87 | 51.72% | 4.25% | 1.46% | 2.68% | 1.57% |
| 6. TREND profitable | 52 | 25.00% | -8.33% | -11.12% | 0.60% | -8.93% |
| 7. TREND plus earnings | 43 | 25.58% | -13.23% | -13.38% | -0.47% | -12.77% |
| 8. PULLBACK | 61 | 55.74% | 3.82% | 2.62% | 1.39% | 2.42% |
| 9. BIG SURPRISE | 31 | 45.16% | 1.77% | -1.19% | 4.80% | -3.03% |
| 10. INSIDERS | 39 | 38.46% | -6.41% | -4.07% | 6.48% | -12.90% |
| 11. SPY TIMING | 2 | 50.00% | -0.86% | -0.86% | -0.66% | -0.20% |

### 2020

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 68 | 52.94% | 38.05% | 4.40% | 11.56% | 26.49% |
| 2. TREND large | 35 | 42.86% | 18.15% | -2.13% | 13.29% | 4.85% |
| 3. TREND no biotech | 59 | 57.63% | 50.54% | 14.11% | 17.45% | 33.09% |
| 4. TREND smooth | 59 | 61.02% | 40.06% | 8.82% | 16.52% | 23.54% |
| 5. TREND top 20 | 80 | 65.00% | 18.40% | 5.80% | 7.42% | 10.98% |
| 6. TREND profitable | 34 | 52.94% | 33.69% | 4.74% | 14.22% | 19.47% |
| 7. TREND plus earnings | 32 | 56.25% | 32.10% | 7.48% | 14.48% | 17.62% |
| 8. PULLBACK | 164 | 52.44% | 5.40% | 1.57% | -0.12% | 5.53% |
| 9. BIG SURPRISE | 68 | 64.71% | 6.72% | 3.94% | 5.60% | 1.12% |
| 10. INSIDERS | 72 | 73.61% | 46.23% | 21.39% | 25.62% | 20.61% |
| 11. SPY TIMING | 1 | 100.00% | 43.08% | 43.08% | 43.28% | -0.20% |

### 2021

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 71 | 33.80% | -4.73% | -9.56% | 4.75% | -9.47% |
| 2. TREND large | 30 | 36.67% | -11.04% | -10.36% | 3.85% | -14.88% |
| 3. TREND no biotech | 68 | 33.82% | -0.58% | -9.02% | 3.29% | -3.88% |
| 4. TREND smooth | 77 | 37.66% | 1.01% | -4.94% | 3.26% | -2.25% |
| 5. TREND top 20 | 78 | 47.44% | 2.56% | -0.84% | 3.52% | -0.97% |
| 6. TREND profitable | 39 | 30.77% | -2.22% | -7.05% | 1.18% | -3.40% |
| 7. TREND plus earnings | 29 | 48.28% | 1.02% | -3.24% | 1.89% | -0.87% |
| 8. PULLBACK | 218 | 40.37% | -0.20% | -3.01% | 2.39% | -2.59% |
| 9. BIG SURPRISE | 82 | 51.22% | 3.57% | 0.07% | 3.32% | 0.25% |
| 10. INSIDERS | 39 | 41.03% | -2.97% | -7.11% | -3.52% | 0.55% |
| 11. SPY TIMING | 0 | n/a | n/a | n/a | n/a | n/a |

### 2022

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 55 | 25.45% | -7.25% | -4.71% | -6.77% | -0.49% |
| 2. TREND large | 30 | 30.00% | -9.93% | -8.84% | -3.65% | -6.28% |
| 3. TREND no biotech | 59 | 27.12% | -3.79% | -9.00% | -2.27% | -1.52% |
| 4. TREND smooth | 68 | 23.53% | -5.54% | -8.49% | -3.50% | -2.05% |
| 5. TREND top 20 | 79 | 40.51% | -4.74% | -4.92% | -2.29% | -2.45% |
| 6. TREND profitable | 47 | 25.53% | -1.72% | -6.57% | -2.69% | 0.96% |
| 7. TREND plus earnings | 40 | 20.00% | -2.51% | -8.64% | -2.41% | -0.11% |
| 8. PULLBACK | 152 | 42.11% | -1.07% | -3.85% | -1.63% | 0.56% |
| 9. BIG SURPRISE | 63 | 44.44% | -5.68% | -4.59% | -3.09% | -2.59% |
| 10. INSIDERS | 54 | 46.30% | 1.12% | -2.64% | -0.86% | 1.98% |
| 11. SPY TIMING | 2 | 0.00% | -7.73% | -7.73% | -7.53% | -0.20% |

### 2023

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 104 | 33.65% | -2.91% | -9.05% | 4.01% | -6.92% |
| 2. TREND large | 38 | 36.84% | 7.89% | -9.07% | 10.39% | -2.51% |
| 3. TREND no biotech | 79 | 36.71% | 2.32% | -8.97% | 9.66% | -7.34% |
| 4. TREND smooth | 90 | 43.33% | 2.64% | -6.98% | 9.55% | -6.90% |
| 5. TREND top 20 | 99 | 43.43% | -1.02% | -2.87% | 4.45% | -5.47% |
| 6. TREND profitable | 47 | 44.68% | 7.80% | -6.66% | 12.88% | -5.08% |
| 7. TREND plus earnings | 46 | 50.00% | 11.20% | -2.05% | 12.59% | -1.39% |
| 8. PULLBACK | 132 | 37.88% | -1.31% | -4.38% | 1.90% | -3.21% |
| 9. BIG SURPRISE | 57 | 61.40% | 0.81% | 5.25% | 4.03% | -3.23% |
| 10. INSIDERS | 47 | 57.45% | 5.53% | 2.45% | 11.63% | -6.10% |
| 11. SPY TIMING | 2 | 100.00% | 12.68% | 12.68% | 12.88% | -0.20% |

### 2024

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 70 | 31.43% | -0.65% | -10.37% | 4.58% | -5.23% |
| 2. TREND large | 26 | 34.62% | 11.04% | -11.06% | 5.33% | 5.70% |
| 3. TREND no biotech | 60 | 31.67% | 5.39% | -7.11% | 5.70% | -0.31% |
| 4. TREND smooth | 58 | 36.21% | 7.07% | -6.93% | 7.69% | -0.62% |
| 5. TREND top 20 | 79 | 41.77% | 9.03% | -4.00% | 4.68% | 4.36% |
| 6. TREND profitable | 27 | 40.74% | 14.97% | -1.90% | 8.48% | 6.48% |
| 7. TREND plus earnings | 36 | 30.56% | 7.88% | -10.37% | 5.45% | 2.43% |
| 8. PULLBACK | 171 | 52.63% | 4.76% | 1.29% | 2.07% | 2.69% |
| 9. BIG SURPRISE | 47 | 57.45% | 3.93% | 1.45% | 4.67% | -0.74% |
| 10. INSIDERS | 39 | 66.67% | 27.26% | 12.04% | 6.71% | 20.56% |
| 11. SPY TIMING | 0 | n/a | n/a | n/a | n/a | n/a |

### 2025

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 80 | 43.75% | 24.08% | -4.42% | 2.78% | 21.30% |
| 2. TREND large | 37 | 48.65% | 20.71% | -0.20% | 8.64% | 12.07% |
| 3. TREND no biotech | 68 | 41.18% | 30.44% | -4.27% | 7.96% | 22.48% |
| 4. TREND smooth | 81 | 37.04% | 30.84% | -4.47% | 7.59% | 23.25% |
| 5. TREND top 20 | 76 | 55.26% | 33.53% | 1.93% | 4.78% | 28.75% |
| 6. TREND profitable | 28 | 50.00% | 35.12% | 0.01% | 7.51% | 27.61% |
| 7. TREND plus earnings | 39 | 41.03% | 22.02% | -4.47% | 6.40% | 15.62% |
| 8. PULLBACK | 205 | 46.83% | 4.20% | -1.29% | 0.60% | 3.60% |
| 9. BIG SURPRISE | 54 | 55.56% | 2.43% | 1.63% | 2.22% | 0.22% |
| 10. INSIDERS | 68 | 66.18% | 15.58% | 6.87% | 11.10% | 4.48% |
| 11. SPY TIMING | 1 | 100.00% | 11.05% | 11.05% | 11.25% | -0.20% |

### 2026

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 1. TREND market filter | 82 | 25.61% | -9.19% | -12.09% | -0.05% | -9.14% |
| 2. TREND large | 32 | 34.38% | 0.09% | -12.54% | 3.97% | -3.88% |
| 3. TREND no biotech | 53 | 37.74% | -6.38% | -10.01% | 1.58% | -7.95% |
| 4. TREND smooth | 62 | 38.71% | -1.97% | -3.91% | 2.55% | -4.52% |
| 5. TREND top 20 | 63 | 42.86% | -3.34% | -3.79% | 1.90% | -5.24% |
| 6. TREND profitable | 31 | 29.03% | -7.79% | -9.69% | 0.70% | -8.49% |
| 7. TREND plus earnings | 40 | 37.50% | -2.23% | -5.52% | 2.45% | -4.69% |
| 8. PULLBACK | 213 | 42.25% | 0.85% | -2.51% | 0.90% | -0.05% |
| 9. BIG SURPRISE | 67 | 49.25% | 1.17% | -0.14% | 2.61% | -1.44% |
| 10. INSIDERS | 43 | 46.51% | -0.05% | -0.53% | 1.19% | -1.25% |
| 11. SPY TIMING | 1 | 100.00% | 1.78% | 1.78% | 1.98% | -0.20% |

## First sample: without the best outcomes

| Variant | Mean | Without best 1% of trades | Mean excess without best 1% | Without 3 best symbols | Symbols removed |
|---|---|---|---|---|---|
| 1. TREND market filter | 3.72% | -1.42% | -3.66% | 0.24% | RIOT, KOD, PL |
| 2. TREND large | 4.84% | 0.93% | -4.62% | 0.75% | HOOD, AMD, BE |
| 3. TREND no biotech | 8.76% | 2.88% | -2.51% | 5.58% | RIOT, PL, HOOD |
| 4. TREND smooth | 8.93% | 3.51% | -2.03% | 5.21% | KOD, OMI, AMR |
| 5. TREND top 20 | 7.20% | 1.98% | -1.26% | 3.55% | KOD, PL, HOOD |
| 6. TREND profitable | 6.75% | 2.75% | -1.95% | 3.33% | BE, HOOD, AMD |
| 7. TREND plus earnings | 6.41% | 1.79% | -2.68% | 2.63% | BE, HOOD, OMI |
| 8. PULLBACK | 1.97% | 0.47% | -0.46% | 1.34% | KOD, OMI, AXSM |
| 9. BIG SURPRISE | 1.89% | 0.99% | -1.84% | 1.17% | MATX, FIX, WAL |
| 10. INSIDERS | 13.48% | 9.07% | 0.31% | 10.26% | SMMT, SCKT, CORZ |
| 11. SPY TIMING | 7.12% | 2.63% | -0.20% | n/a | SPY |

## First sample: without mixed ticker histories

Removes the trades of the 130 symbols with a ticker change inside their price history. Rankings are not recomputed, and pass/fail above keeps these symbols.

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess | Portfolio per year | Worst drawdown |
|---|---|---|---|---|---|---|---|---|
| 1. TREND market filter | 487 | 34.91% | 4.33% | -7.38% | 2.10% | 2.23% | 7.43% | -42.40% |
| 2. TREND large | 215 | 39.53% | 6.48% | -6.66% | 5.48% | 1.00% | 15.40% | -39.46% |
| 3. TREND no biotech | 409 | 36.67% | 8.94% | -7.21% | 5.63% | 3.31% | 17.18% | -41.82% |
| 4. TREND smooth | 464 | 40.52% | 9.85% | -4.88% | 5.62% | 4.23% | 20.04% | -37.72% |
| 5. TREND top 20 | 520 | 49.62% | 7.87% | -0.07% | 3.44% | 4.43% | 23.51% | -51.00% |
| 6. TREND profitable | 254 | 35.83% | 7.35% | -6.85% | 4.79% | 2.56% | 18.39% | -43.92% |
| 7. TREND plus earnings | 268 | 38.43% | 7.10% | -6.61% | 5.19% | 1.91% | 13.49% | -47.23% |
| 8. PULLBACK | 1038 | 45.76% | 1.89% | -1.33% | 0.90% | 0.99% | 20.47% | -62.61% |
| 9. BIG SURPRISE | 421 | 53.92% | 2.05% | 1.03% | 2.91% | -0.86% | 7.14% | -47.32% |
| 10. INSIDERS | 331 | 58.01% | 14.41% | 4.22% | 9.30% | 5.11% | 27.29% | -57.81% |
| 11. SPY TIMING | 9 | 66.67% | 7.12% | 1.78% | 7.32% | -0.20% | 6.91% | -26.41% |

## First sample: portfolio by year

Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown inside the year.

| Variant | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 | Per year, full period | Average open positions |
|---|---|---|---|---|---|---|---|---|---|---|
| SPY | 28.79% / -6.62% | 16.16% / -34.10% | 27.04% / -5.42% | -19.48% / -25.36% | 24.29% / -10.29% | 23.30% / -8.41% | 16.35% / -19.00% | 8.55% / -11.62% | 14.59% | 1 |
| 1. TREND market filter | 7.88% / -13.45% | 17.84% / -43.18% | 12.94% / -24.67% | -15.76% / -18.47% | -8.12% / -22.12% | 18.24% / -12.19% | 23.74% / -24.98% | -6.14% / -33.13% | 5.44% | 24.9 |
| 2. TREND large | 1.47% / -14.72% | 50.96% / -38.48% | 0.07% / -29.34% | -17.51% / -26.95% | 4.46% / -25.73% | 28.68% / -18.35% | 38.22% / -38.75% | 13.96% / -35.64% | 13.14% | 14.3 |
| 3. TREND no biotech | 2.70% / -11.03% | 51.78% / -41.79% | 15.97% / -23.28% | -9.34% / -23.40% | 8.12% / -21.95% | 26.03% / -12.63% | 38.09% / -35.99% | 17.66% / -33.96% | 17.54% | 28.0 |
| 4. TREND smooth | 16.94% / -10.13% | 73.48% / -38.02% | 15.62% / -23.33% | -11.84% / -21.21% | 8.03% / -15.91% | 14.65% / -10.56% | 20.76% / -30.12% | 23.05% / -24.41% | 18.24% | 32.3 |
| 5. TREND top 20 | 30.04% / -12.68% | 57.82% / -39.27% | 21.89% / -31.00% | -14.60% / -23.71% | 0.90% / -23.31% | 32.10% / -16.64% | 43.17% / -38.71% | 15.06% / -32.79% | 21.39% | 19.9 |
| 6. TREND profitable | 2.13% / -11.33% | 40.94% / -42.58% | 23.55% / -16.49% | -11.31% / -22.08% | 13.36% / -15.83% | 20.91% / -11.37% | 35.93% / -33.45% | 21.51% / -41.90% | 17.30% | 17.8 |
| 7. TREND plus earnings | -2.99% / -14.02% | 31.59% / -43.71% | 24.74% / -15.17% | -12.75% / -20.91% | 15.44% / -17.78% | 24.35% / -17.23% | 25.56% / -31.30% | 26.62% / -35.61% | 15.57% | 18.0 |
| 8. PULLBACK | 61.74% / -22.00% | 68.58% / -38.38% | 15.76% / -33.78% | 2.14% / -29.33% | -8.62% / -38.29% | 39.73% / -27.17% | 80.18% / -37.75% | -3.02% / -46.78% | 28.07% | 13.7 |
| 9. BIG SURPRISE | 24.61% / -10.72% | 5.28% / -45.45% | 37.82% / -11.54% | -33.51% / -35.17% | 14.73% / -22.99% | 13.05% / -17.02% | 3.09% / -32.69% | 4.10% / -29.35% | 6.67% | 13.8 |
| 10. INSIDERS | 30.23% / -22.00% | 37.20% / -53.71% | 58.85% / -25.05% | -17.73% / -24.64% | 40.03% / -15.67% | 49.47% / -14.86% | 17.54% / -22.20% | 19.93% / -22.43% | 27.38% | 24.2 |
| 11. SPY TIMING | 6.29% / -10.60% | 13.87% / -13.07% | 27.04% / -5.42% | -22.41% / -24.03% | 8.00% / -10.29% | 23.30% / -8.41% | 10.13% / -10.04% | -2.60% / -11.46% | 6.91% | 0.8 |

## First sample: against the random control

100 runs per variant. Same number of entries per month and same planned holding periods, random eligible stock and day; variant 1 takes the same market exit, variants 2 and 9 the same dollar-volume floor. "Beaten" is the share of runs the variant is above.

| Variant | Period | Measure | Variant value | Random median | Random 5th-95th | Beaten |
|---|---|---|---|---|---|---|
| 1. TREND market filter | All | Mean excess per trade | 1.33% | -1.70% | -3.61% to 1.10% | 96% |
| 1. TREND market filter | All | Portfolio per year | 5.44% | -2.38% | -8.43% to 2.32% | 100% |
| 1. TREND market filter | 2019-2023 | Mean excess per trade | 0.57% | -2.14% | -4.57% to 1.86% | 88% |
| 1. TREND market filter | 2019-2023 | Portfolio per year | 2.14% | -5.34% | -12.26% to 0.57% | 97% |
| 1. TREND market filter | 2024-2026 | Mean excess per trade | 2.53% | -1.18% | -4.08% to 3.00% | 92% |
| 1. TREND market filter | 2024-2026 | Portfolio per year | 11.25% | 2.28% | -6.99% to 12.54% | 88% |
| 2. TREND large | All | Mean excess per trade | -0.95% | -1.41% | -4.00% to 2.79% | 58% |
| 2. TREND large | All | Portfolio per year | 13.14% | 10.29% | 3.68% to 18.66% | 72% |
| 2. TREND large | 2019-2023 | Mean excess per trade | -4.48% | -1.26% | -5.55% to 3.64% | 11% |
| 2. TREND large | 2019-2023 | Portfolio per year | 5.74% | 10.11% | 0.26% to 19.39% | 23% |
| 2. TREND large | 2024-2026 | Mean excess per trade | 4.95% | -2.02% | -6.11% to 5.73% | 91% |
| 2. TREND large | 2024-2026 | Portfolio per year | 26.79% | 12.12% | 0.27% to 28.24% | 94% |
| 3. TREND no biotech | All | Mean excess per trade | 3.08% | -1.66% | -4.06% to 1.50% | 99% |
| 3. TREND no biotech | All | Portfolio per year | 17.54% | 8.41% | 3.34% to 14.86% | 98% |
| 3. TREND no biotech | 2019-2023 | Mean excess per trade | 1.45% | -1.85% | -4.40% to 2.00% | 92% |
| 3. TREND no biotech | 2019-2023 | Portfolio per year | 12.15% | 7.54% | 2.42% to 15.80% | 84% |
| 3. TREND no biotech | 2024-2026 | Mean excess per trade | 6.02% | -1.60% | -5.87% to 4.48% | 97% |
| 3. TREND no biotech | 2024-2026 | Portfolio per year | 27.23% | 8.65% | -0.17% to 20.26% | 100% |
| 4. TREND smooth | All | Mean excess per trade | 3.24% | -1.90% | -4.65% to 1.27% | 98% |
| 4. TREND smooth | All | Portfolio per year | 18.24% | 8.51% | 2.27% to 13.39% | 100% |
| 4. TREND smooth | 2019-2023 | Mean excess per trade | 0.67% | -2.20% | -5.22% to 2.35% | 87% |
| 4. TREND smooth | 2019-2023 | Portfolio per year | 17.48% | 8.75% | -0.52% to 15.31% | 99% |
| 4. TREND smooth | 2024-2026 | Mean excess per trade | 7.80% | -1.33% | -5.77% to 4.24% | 99% |
| 4. TREND smooth | 2024-2026 | Portfolio per year | 19.61% | 9.50% | -0.58% to 18.89% | 96% |
| 5. TREND top 20 | All | Mean excess per trade | 3.75% | -1.03% | -2.46% to 0.91% | 99% |
| 5. TREND top 20 | All | Portfolio per year | 21.39% | 7.78% | 1.52% to 14.75% | 100% |
| 5. TREND top 20 | 2019-2023 | Mean excess per trade | 0.48% | -0.91% | -2.72% to 0.98% | 88% |
| 5. TREND top 20 | 2019-2023 | Portfolio per year | 16.64% | 6.76% | 0.88% to 15.43% | 96% |
| 5. TREND top 20 | 2024-2026 | Mean excess per trade | 10.09% | -1.32% | -4.16% to 4.84% | 99% |
| 5. TREND top 20 | 2024-2026 | Portfolio per year | 29.86% | 8.88% | -2.33% to 23.63% | 97% |
| 6. TREND profitable | All | Mean excess per trade | 1.83% | -2.78% | -5.76% to 1.89% | 94% |
| 6. TREND profitable | All | Portfolio per year | 17.30% | 7.41% | 1.27% to 16.64% | 96% |
| 6. TREND profitable | 2019-2023 | Mean excess per trade | -0.59% | -3.37% | -6.80% to 2.24% | 86% |
| 6. TREND profitable | 2019-2023 | Portfolio per year | 12.36% | 7.07% | -0.31% to 16.38% | 80% |
| 6. TREND profitable | 2024-2026 | Mean excess per trade | 7.96% | -1.61% | -6.64% to 6.55% | 98% |
| 6. TREND profitable | 2024-2026 | Portfolio per year | 26.16% | 8.50% | -2.64% to 22.92% | 97% |
| 7. TREND plus earnings | All | Mean excess per trade | 1.41% | -2.38% | -5.62% to 1.09% | 95% |
| 7. TREND plus earnings | All | Portfolio per year | 15.57% | 8.48% | 1.30% to 16.34% | 94% |
| 7. TREND plus earnings | 2019-2023 | Mean excess per trade | -0.41% | -2.86% | -6.58% to 1.88% | 83% |
| 7. TREND plus earnings | 2019-2023 | Portfolio per year | 9.93% | 8.03% | -0.18% to 17.87% | 62% |
| 7. TREND plus earnings | 2024-2026 | Mean excess per trade | 4.43% | -1.80% | -7.96% to 3.90% | 95% |
| 7. TREND plus earnings | 2024-2026 | Portfolio per year | 25.74% | 8.86% | -2.40% to 20.63% | 98% |
| 8. PULLBACK | All | Mean excess per trade | 1.02% | -0.72% | -1.41% to -0.02% | 100% |
| 8. PULLBACK | All | Portfolio per year | 28.07% | 3.22% | -5.84% to 11.27% | 100% |
| 8. PULLBACK | 2019-2023 | Mean excess per trade | 0.21% | -0.89% | -1.60% to 0.39% | 93% |
| 8. PULLBACK | 2019-2023 | Portfolio per year | 24.18% | 2.14% | -7.78% to 15.91% | 98% |
| 8. PULLBACK | 2024-2026 | Mean excess per trade | 2.01% | -0.65% | -1.72% to 0.48% | 100% |
| 8. PULLBACK | 2024-2026 | Portfolio per year | 34.98% | 4.13% | -8.07% to 16.83% | 99% |
| 9. BIG SURPRISE | All | Mean excess per trade | -0.99% | -0.32% | -1.76% to 2.05% | 25% |
| 9. BIG SURPRISE | All | Portfolio per year | 6.67% | 11.05% | 1.13% to 19.83% | 19% |
| 9. BIG SURPRISE | 2019-2023 | Mean excess per trade | -1.14% | -0.28% | -2.13% to 2.91% | 20% |
| 9. BIG SURPRISE | 2019-2023 | Portfolio per year | 6.66% | 10.33% | -1.16% to 23.05% | 30% |
| 9. BIG SURPRISE | 2024-2026 | Mean excess per trade | -0.71% | -0.85% | -3.64% to 2.30% | 53% |
| 9. BIG SURPRISE | 2024-2026 | Portfolio per year | 6.71% | 11.74% | -4.04% to 26.51% | 29% |
| 10. INSIDERS | All | Mean excess per trade | 4.68% | -0.41% | -3.22% to 3.12% | 100% |
| 10. INSIDERS | All | Portfolio per year | 27.38% | 9.05% | 1.99% to 16.66% | 100% |
| 10. INSIDERS | 2019-2023 | Mean excess per trade | 3.28% | 0.09% | -4.62% to 4.72% | 91% |
| 10. INSIDERS | 2019-2023 | Portfolio per year | 26.81% | 9.62% | -0.62% to 17.08% | 100% |
| 10. INSIDERS | 2024-2026 | Mean excess per trade | 7.02% | -0.58% | -5.47% to 5.16% | 99% |
| 10. INSIDERS | 2024-2026 | Portfolio per year | 28.46% | 8.74% | -3.12% to 20.42% | 100% |

Random entries that could not be placed, out of all requested: 1: 0%, 2: 0%, 3: 0%, 4: 0%, 5: 0%, 6: 0%, 7: 0%, 8: 0%, 9: 0%, 10: 0%.

## First sample: exits caused by missing data

| Variant | Closed at last price (delisted) | Still open at end of data |
|---|---|---|
| 1. TREND market filter | 20 | 19 |
| 2. TREND large | 11 | 11 |
| 3. TREND no biotech | 27 | 17 |
| 4. TREND smooth | 26 | 29 |
| 5. TREND top 20 | 21 | 20 |
| 6. TREND profitable | 12 | 14 |
| 7. TREND plus earnings | 9 | 16 |
| 8. PULLBACK | 5 | 12 |
| 9. BIG SURPRISE | 2 | 17 |
| 10. INSIDERS | 3 | 22 |
| 11. SPY TIMING | 0 | 0 |

## First sample: look-ahead test

All data after each cutoff was deleted and the variants re-run; entries and exits up to the cutoff must be identical.

| Cutoff | Variant | Entries compared | Exits compared | Identical |
|---|---|---|---|---|
| 2020-06-30 | TREND market filter | 108 | 89 | yes |
| 2020-06-30 | TREND large | 46 | 30 | yes |
| 2020-06-30 | TREND no biotech | 95 | 71 | yes |
| 2020-06-30 | TREND smooth | 95 | 69 | yes |
| 2020-06-30 | TREND top 20 | 130 | 110 | yes |
| 2020-06-30 | TREND profitable | 74 | 59 | yes |
| 2020-06-30 | TREND plus earnings | 62 | 50 | yes |
| 2020-06-30 | PULLBACK | 133 | 120 | yes |
| 2020-06-30 | BIG SURPRISE | 51 | 39 | yes |
| 2020-06-30 | INSIDERS | 99 | 39 | yes |
| 2020-06-30 | SPY TIMING | 3 | 2 | yes |
| 2022-03-15 | TREND market filter | 225 | 223 | yes |
| 2022-03-15 | TREND large | 100 | 87 | yes |
| 2022-03-15 | TREND no biotech | 206 | 183 | yes |
| 2022-03-15 | TREND smooth | 219 | 187 | yes |
| 2022-03-15 | TREND top 20 | 267 | 246 | yes |
| 2022-03-15 | TREND profitable | 140 | 119 | yes |
| 2022-03-15 | TREND plus earnings | 112 | 99 | yes |
| 2022-03-15 | PULLBACK | 473 | 464 | yes |
| 2022-03-15 | BIG SURPRISE | 195 | 181 | yes |
| 2022-03-15 | INSIDERS | 160 | 131 | yes |
| 2022-03-15 | SPY TIMING | 3 | 3 | yes |
| 2024-09-30 | TREND market filter | 426 | 389 | yes |
| 2024-09-30 | TREND large | 177 | 159 | yes |
| 2024-09-30 | TREND no biotech | 370 | 331 | yes |
| 2024-09-30 | TREND smooth | 399 | 351 | yes |
| 2024-09-30 | TREND top 20 | 483 | 453 | yes |
| 2024-09-30 | TREND profitable | 242 | 217 | yes |
| 2024-09-30 | TREND plus earnings | 214 | 191 | yes |
| 2024-09-30 | PULLBACK | 846 | 828 | yes |
| 2024-09-30 | BIG SURPRISE | 339 | 327 | yes |
| 2024-09-30 | INSIDERS | 277 | 258 | yes |
| 2024-09-30 | SPY TIMING | 7 | 6 | yes |

## First sample: symbol lists

### No price data

SPNC, GI, TLMR, WSTC, WFM, SCLN, CLAC, XXIA, GMCR, CETC, AMCC, MKTO, MEMP, IL, FCFP, HOL, WIBC, PULB, APIC, SBSA, RSTI, ENOC, DTLK, SFG, METR, END, ONVI, COSI, FWAA

### Excluded as possible reused tickers

- RGF: no prices from 2025-02-11 to 2025-06-11
- GRYP: reverse merger: Akerna merged into Gryphon Digital Mining (ticker change 2024-02-09)
- SZZL: no prices from 2024-02-27 to 2025-05-23
- KSPN: 0.0x price jump across a halt ending 2024-07-19
- OABIV: no prices from 2024-04-04 to 2024-05-09
- DECA: no prices from 2025-05-12 to 2025-06-12
- HIL: no prices from 2018-08-13 to 2018-10-18
- LIAN: no prices from 2024-04-30 to 2024-09-16
- TYDEV: 0.2x price jump across a halt ending 2022-07-29
- RENX: no prices from 2018-09-10 to 2025-11-25
- CTAA: no prices from 2021-02-12 to 2026-04-16
- GEEX: no prices from 2023-04-21 to 2024-03-15
- KMPH: no prices from 2020-05-20 to 2021-01-08
- CECO: ticker was renamed to PRDO on 2020-01-02, with a price gap or jump there
- EIGR: no prices from 2024-05-07 to 2025-01-16
- ITG: no prices from 2019-02-28 to 2026-07-01
- NIR: no prices from 2024-01-16 to 2025-01-16
- NXU: no prices from 2022-02-11 to 2022-09-27
- IQMD: no prices from 2023-05-10 to 2024-03-15
- CITE: no prices from 2025-02-11 to 2025-06-11
- FUV: no prices from 2024-06-07 to 2024-09-16
- UAM: no prices from 2019-06-07 to 2019-12-09
- VLON: no prices from 2023-04-21 to 2024-03-15

### Ticker changes inside the price history (kept)

COGT to FLNT on 2018-04-16, DHCA to BNAI on 2024-03-15, GRIL to SDOT on 2023-07-27, NSCO to CTOS on 2021-04-05, CIC to CTOS on 2019-08-05, IAC to MTCH on 2020-07-01, MCAC to PLBY on 2021-02-11, MCACU to PLBY on 2020-09-02, PAIC to REVB on 2022-01-11, DFNS to IRNT on 2021-08-27, PBIB to LMST on 2018-06-19, SMLP to SMC on 2024-08-01, AESE to AGAE on 2022-12-01, CTRA to AMR on 2021-02-04, CNTE to AMR on 2018-11-09, RWOD to WENA on 2024-06-24, MODG to CALY on 2026-01-16, CALY to CALI on 2024-10-10 (prices stay under CALY), LIXT to NMAD on 2026-07-06, NMAD to LIXT on 2026-07-02 (prices stay under NMAD), BBI to FRTX on 2022-09-08, FDXF.V to FDXF on 2026-06-01, INT to WKC on 2023-06-16, LGST to TVGN on 2024-02-15, TRAXV to TRAX on 2026-04-20, WAVS to CYCU on 2025-02-18, GSVC to SSSS on 2019-08-01, CARA to TVRD on 2025-04-16, DMYQ to PL on 2021-12-08, RYI to RYZ on 2026-02-24, INM to MTRI on 2026-11-09, ENFA to BZFD on 2021-12-06, OCN to ONIT on 2024-06-10, FG.V to FG on 2022-12-01, HSAQ to OBIO on 2023-01-27, AI to AAIC on 2020-10-26, CLAY to MOBX on 2023-12-22, LGVW to BFLY on 2021-02-16, LGVW.U to BFLY on 2020-07-15, PSAC to FFIE on 2021-07-22, PSACU to FFIE on 2020-09-04, DHHC to UHG on 2023-03-31, AHP to BHR on 2018-04-24, NLOP.V to NLOP on 2023-11-02, PX to RPC on 2026-02-11, MBC.V to MBC on 2022-12-15, CGEH to CEPL on 2026-07-08, STRC to PDYN on 2024-04-08, VHNA to RDZN on 2023-09-21, YOSH to VSTD on 2025-09-03, TRLI to RCRT on 2019-05-20, BKH to HZN on 2026-11-16, MTPD to META on 2026-10-30, FB to META on 2022-06-09, META to METV on 2022-01-31 (prices stay under META), OXAC to JTAI on 2023-08-11, WTW to WW on 2019-04-22, AOBC to SWBI on 2020-06-01, AMBC to OSG on 2025-11-20, HEAR to TBCH on 2025-01-07, SLVM.V to SLVM on 2021-10-01, SRAC to MNTS on 2021-08-13, SRACU to MNTS on 2020-01-29, SGBX to OLOX on 2026-01-22, FLT to CPAY on 2024-03-25, DNJR to BTBT on 2020-08-07, MGPI to CASK on 2026-11-02, CASK to IPST on 2025-09-22 (prices stay under CASK), MIII to IEA on 2018-05-02, XSPA to XWEL on 2022-10-25, BTX to ERNA on 2022-10-17, JCOM to ZD on 2021-10-08, FVAC to MP on 2020-11-18, FVAC.U to MP on 2020-06-24, CDXC to NAGE on 2025-03-19, NCR to VYX on 2023-10-17, AXL to DCH on 2026-02-05, MDCA to STGW on 2021-08-03, OSMT to RVLP on 2022-01-19, SOLV.V to SOLV on 2024-04-01, DTEFU to DTP on 2019-11-07, SSC to IDEX on 2018-11-16, SDEV to BYRN on 2020-03-04, FGNA to OPFI on 2021-07-21, CEGVV to CEG on 2022-02-02, CEGV to CEG on 2022-02-02, DWDP to DD on 2019-06-03, CCIV to LCID on 2021-07-26, CCIV.U to LCID on 2020-09-22, TDAC to LTRY on 2021-11-01, ERA to VTOL on 2020-06-12, THCB to MVST on 2021-07-26, THCBU to MVST on 2019-03-29, AIKI to DOMH on 2022-12-22, CEIX to CNR on 2025-01-15 (prices stay under CEIX), BDGE to DCOM on 2021-02-01, AHH to AHRT on 2026-03-02, BHVN.V to BHVN on 2022-10-04, CMLT to EQRX on 2021-12-20, CFFA to GCMG on 2020-11-18, CFFAU to GCMG on 2019-02-21, SCVL to SHOE on 2026-06-12, KOYN to FDGX on 2026-11-19, NYCB to FLG on 2024-10-28, RONI to NPWR on 2023-06-09, WTRH to ASAP on 2022-11-22, SPHA to PGAC on 2025-08-08, AIFE to PGAC on 2025-08-08, IIVIP to IIVI on 2023-02-23, IIVI to COHR on 2022-09-08 (prices stay under IIVI), VGII to GROV on 2022-06-17, INDU to BBCP on 2018-12-07, POAI to AGPU on 2025-12-12, PFMT to PHLT on 2024-12-18, CRTX to QNCX on 2022-08-01, KVSB to KIND on 2021-11-08, YMTX to KA on 2022-12-19, IACB to CTV on 2021-12-01, ASGN to EFOR on 2026-04-24, MSPR to LIFW on 2023-01-03, NLOK to GEN on 2022-11-08, ROLL to RBC on 2022-09-26, RBC to RRX on 2021-10-05 (prices stay under RBC), MOSY to PRSO on 2021-12-20, TAXA to FRG on 2019-10-21, TAX to FRG on 2018-10-05, SYNL to ACNT on 2022-08-11, IAC to MTCH on 2020-07-01 (prices stay under IAC), GPS to GAP on 2024-08-22, HRS to LHX on 2019-07-01, LSH to QNME on 2026-08-04, SVAC to CYXT on 2021-07-30, VSTS.V to VSTS on 2023-10-02, AMEH to ASTH on 2024-02-26, QLGN to AIXC on 2025-11-19, AIXC to FFR on 2026-09-30 (prices stay under AIXC), DMYI to IONQ on 2021-10-01, OBLN to RSLS on 2021-06-16, CSU to SNDA on 2021-11-15, VRAR to GGRP on 2026-02-19, ADIL to AZR on 2026-10-29, HAPP to PAVS on 2023-03-14, DFPH to TOI on 2021-11-15, EXPI to AGNT on 2026-05-08, DOMO to HUCK on 2026-09-24, ITEK to RCKT on 2018-01-05, RSLS to HIND on 2025-08-15, FI to XPRO on 2021-10-04, RELI to EZRA on 2026-01-26, BOMN to BOC on 2022-02-22, HVII to ONEN on 2026-09-24

### Overnight moves above 5x or below 0.2x (kept)

GNLN 2025-04-24 0.09x, AVTE 2024-06-17 0.10x, IRNT 2023-08-07 0.20x, IRNT 2023-09-11 14.76x, IRNT 2023-10-16 0.17x, IRNT 2023-10-25 0.03x, HGEN 2023-10-19 0.03x, HGEN 2023-10-31 0.15x, HGEN 2023-11-01 0.15x, HGEN 2023-12-07 0.17x, HGEN 2024-01-19 0.10x, HGEN 2024-01-23 10.00x, TVRD 2025-10-13 0.15x, NXTD 2021-10-18 8.87x, VSTD 2026-08-18 0.18x, CFRX 2022-07-14 0.20x, SCKT 2026-08-10 6.76x, IDEX 2024-08-15 0.00x, IDEX 2024-08-16 0.03x, IDEX 2024-09-18 0.01x, IDEX 2024-09-19 0.02x, IDEX 2024-09-24 0.18x, IDEX 2024-10-01 0.19x, IDEX 2024-10-11 0.03x, IDEX 2024-10-14 0.01x, IDEX 2024-10-28 0.12x, IDEX 2024-11-06 0.18x, IDEX 2024-12-03 0.17x, IDEX 2025-01-03 0.10x, IDEX 2025-01-07 10.00x, IDEX 2025-01-13 0.08x, BENF 2026-09-23 5.42x, SCON 2020-09-10 8.57x, RPHM 2023-12-14 0.16x, RPHM 2024-10-04 0.10x, GLYC 2024-05-06 0.19x, ARGS 2018-01-19 17.95x, DCPH 2021-11-08 0.10x, DCPH 2021-11-10 9.67x, DCPH 2021-12-20 0.10x, DCPH 2022-01-07 10.18x, DCPH 2022-04-04 0.10x, DCPH 2022-05-09 9.82x, DCPH 2022-05-10 0.11x, CUDA 2018-02-12 0.16x, TDW-WTA 2023-07-10 0.15x, TDW-WTA 2023-07-11 0.16x, TDW-WTA 2023-07-12 0.15x, TDW-WTA 2023-07-13 0.19x

## Holdout: trades

### All

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 548 | 35.77% | 7.70% | -4.84% | 5.97% | 1.74% |

### 2019-2023

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 365 | 37.53% | 11.54% | -3.71% | 5.71% | 5.83% |

### 2024-2026

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 183 | 32.24% | 0.04% | -6.22% | 6.48% | -6.44% |

### 2019

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 70 | 25.71% | -5.41% | -5.76% | -0.19% | -5.22% |

### 2020

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 71 | 56.34% | 38.55% | 12.87% | 15.91% | 22.64% |

### 2021

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 75 | 33.33% | -5.31% | -7.00% | 1.89% | -7.19% |

### 2022

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 79 | 25.32% | -3.54% | -5.40% | -0.60% | -2.94% |

### 2023

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 70 | 48.57% | 36.18% | -0.34% | 12.49% | 23.70% |

### 2024

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 56 | 44.64% | 8.14% | -2.54% | 10.11% | -1.97% |

### 2025

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 62 | 29.03% | -1.71% | -7.55% | 8.00% | -9.71% |

### 2026

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|
| 4. TREND smooth | 65 | 24.62% | -5.26% | -9.88% | 1.90% | -7.16% |

## Holdout: without the best outcomes

| Variant | Mean | Without best 1% of trades | Mean excess without best 1% | Without 3 best symbols | Symbols removed |
|---|---|---|---|---|---|
| 4. TREND smooth | 7.70% | 1.28% | -4.11% | 2.74% | APP, APPS, CRS |

## Holdout: without mixed ticker histories

Removes the trades of the 106 symbols with a ticker change inside their price history. Rankings are not recomputed, and pass/fail above keeps these symbols.

| Variant | Trades | Winners | Mean | Median | SPY same dates | Mean excess | Portfolio per year | Worst drawdown |
|---|---|---|---|---|---|---|---|---|
| 4. TREND smooth | 483 | 36.23% | 8.02% | -4.67% | 5.84% | 2.18% | 12.68% | -39.70% |

## Holdout: portfolio by year

Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown inside the year.

| Variant | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 | Per year, full period | Average open positions |
|---|---|---|---|---|---|---|---|---|---|---|
| SPY | 28.79% / -6.62% | 16.16% / -34.10% | 27.04% / -5.42% | -19.48% / -25.36% | 24.29% / -10.29% | 23.30% / -8.41% | 16.35% / -19.00% | 8.55% / -11.62% | 14.59% | 1 |
| 4. TREND smooth | 9.51% / -8.70% | 75.73% / -40.15% | 11.58% / -21.51% | -20.61% / -27.92% | 14.51% / -14.11% | 24.67% / -10.40% | 8.36% / -24.62% | -3.22% / -26.75% | 12.47% | 32.3 |

## Holdout: against the random control

100 runs per variant. Same number of entries per month and same planned holding periods, random eligible stock and day; variant 1 takes the same market exit, variants 2 and 9 the same dollar-volume floor. "Beaten" is the share of runs the variant is above.

| Variant | Period | Measure | Variant value | Random median | Random 5th-95th | Beaten |
|---|---|---|---|---|---|---|
| 4. TREND smooth | All | Mean excess per trade | 1.74% | -3.16% | -5.61% to -0.12% | 100% |
| 4. TREND smooth | All | Portfolio per year | 12.47% | 6.30% | 1.46% to 11.52% | 98% |
| 4. TREND smooth | 2019-2023 | Mean excess per trade | 5.83% | -3.16% | -5.44% to 1.27% | 100% |
| 4. TREND smooth | 2019-2023 | Portfolio per year | 14.35% | 5.57% | -0.29% to 12.34% | 97% |
| 4. TREND smooth | 2024-2026 | Mean excess per trade | -6.44% | -3.38% | -6.99% to 1.34% | 14% |
| 4. TREND smooth | 2024-2026 | Portfolio per year | 9.42% | 8.08% | -0.30% to 16.87% | 60% |

Random entries that could not be placed, out of all requested: 4: 0%.

## Holdout: exits caused by missing data

| Variant | Closed at last price (delisted) | Still open at end of data |
|---|---|---|
| 4. TREND smooth | 28 | 25 |

## Holdout: look-ahead test

All data after each cutoff was deleted and the variants re-run; entries and exits up to the cutoff must be identical.

| Cutoff | Variant | Entries compared | Exits compared | Identical |
|---|---|---|---|---|
| 2020-06-30 | TREND smooth | 110 | 86 | yes |
| 2022-03-15 | TREND smooth | 236 | 203 | yes |
| 2024-09-30 | TREND smooth | 407 | 351 | yes |

## Holdout: symbol lists

### No price data

DBDR, HEOP, WMAR, PVTB, BWGC, ARWA, LVLT, GFZ, MHGC, LSBG, ELNK, SODR, JW, NVSL, WNR, AIII, ALOHA, HTCH, BRCD, MTSN, KKD, POZN, SOCB, ENH, UTEK, NTI, PSUN, SFN, RHDM, ACW, DMYI, DTSI, PPS

### Excluded as possible reused tickers

- NSTD: no prices from 2024-07-02 to 2024-08-12
- MEDS: no prices from 2018-06-27 to 2018-08-08
- CCII: no prices from 2025-07-15 to 2025-08-22
- VIEW: no prices from 2024-05-01 to 2025-01-16
- CMCA: no prices from 2024-07-09 to 2025-01-10
- REVE: no prices from 2023-04-18 to 2024-03-11
- OTRK: no prices from 2025-09-29 to 2025-11-19
- XOG: no prices from 2020-06-24 to 2021-01-21
- HONIV: no prices from 2025-10-29 to 2026-06-15
- FXCO: no prices from 2023-10-24 to 2023-12-07
- NMP: no prices from 2025-07-15 to 2025-09-03
- AXLA: no prices from 2023-12-29 to 2024-05-13
- XMAX: no prices from 2025-11-05 to 2026-04-20
- DYNC: no prices from 2018-04-10 to 2018-05-21
- BACQ: no prices from 2026-04-06 to 2026-05-15
- ACF: 20.0x price jump across a halt ending 2018-04-02
- TWLV: no prices from 2024-06-21 to 2026-01-09
- ROI: no prices from 2021-03-26 to 2021-04-29
- BID: no prices from 2019-10-02 to 2026-07-20
- BPAC: no prices from 2023-06-05 to 2026-01-06
- QTI: ticker change near IPO date 2024-03-05, with a price gap or jump there
- INBXV: no prices from 2024-05-29 to 2025-01-16
- PIK: no prices from 2025-02-11 to 2025-06-11
- VNME: no prices from 2025-07-15 to 2025-08-22
- LAZY: no prices from 2024-02-14 to 2025-01-16
- OLB: no prices from 2018-01-19 to 2018-03-16
- ME: no prices from 2025-04-28 to 2025-06-12

### Ticker changes inside the price history (kept)

KD.V to KD on 2021-11-04, SVMK to MNTV on 2021-06-15, TOI to STLN on 2026-08-04, EQV to FTW on 2025-11-03, WSTG to CLMB on 2022-10-31, HILS to THAR on 2023-09-25, TWNT to LLAP on 2022-03-28, SLD to RC on 2018-10-01, IPA to HYFT on 2025-09-04, HBHC to HWC on 2018-05-25, MCG to SHCO on 2023-03-20, LDWY to TULP on 2026-02-02, ISIG to TULP on 2026-02-01, NMAD to LIXT on 2026-07-02, MLND to TPST on 2021-06-28, OVAS to TPST on 2018-12-12, METB to METC on 2023-06-22, ROC to DTI on 2023-06-21, MEG to ONT on 2026-05-04, FUSE to ML on 2021-09-23, FBHS to FBIN on 2022-12-15, WMIH to COOP on 2018-10-11, KFS to KWY on 2026-05-19, FSII to PRDS on 2021-12-27, RCRT to NIXX on 2024-10-01, NEBU to LPRO on 2020-06-11, NEBUU to LPRO on 2018-09-16, FFIE to FFAI on 2025-03-10, CCX to SKIL on 2021-06-14, CCX.U to SKIL on 2019-07-30, LIVX to LVO on 2021-10-06, HEAR to TBCH on 2025-01-07 (prices stay under HEAR), IPAX to LUNR on 2023-02-14, GMRE to XRN on 2026-02-23, WISA to DVLT on 2025-02-14, CR.V to CR on 2023-04-04, CR to CXT on 2023-04-04 (prices stay under CR), KAR to OPLN on 2025-12-26 (prices stay under KAR), AROC to IDLDX on 2025-05-27 (prices stay under AROC), ATAC to HFFG on 2018-08-31, BKHA to VESI on 2026-11-23, TVAC to ISPO on 2022-02-14, PKI to RVTY on 2023-05-16, NR to NPKI on 2024-12-19, LOKB to NVTS on 2021-10-20, FGEN to KYNB on 2026-01-08, COOL to PTE on 2018-09-19, RNA to RNAM on 2026-02-26, KRAQ to NTAQ on 2026-12-16, IDSY to PWFL on 2019-10-10, RMBL to RDNW on 2025-08-13, REPR to KRMD on 2019-10-24, PTSI to PAMT on 2024-11-12, SBE to CHPT on 2021-03-01, SBE.U to CHPT on 2019-09-18, TGL to TSGB on 2026-12-07, MNLO to VYNE on 2020-09-08, DYNS to SNTI on 2022-06-09, RAL.V to RAL on 2025-06-30, KCAC to QS on 2020-11-27, KCAC.U to QS on 2020-08-19, CNLMF to CNL on 2026-08-10, MEIP to LITS on 2025-09-11, RXN to ZWS on 2021-10-05, ERI to CZR on 2020-07-21, GLBL to ALTI on 2023-01-04, NVRI.V to NVRI on 2026-06-02, VLTO.V to VLTO on 2023-10-02, ROCG to TYGO on 2023-05-24, PEIX to ALTO on 2021-02-01, BOLD to AATD on 2026-12-22, ESDI to EAST on 2018-01-04, AMOT to ALNT on 2023-08-23, MLNK to STCN on 2018-03-13, MBAV to VLOS on 2026-07-23 (prices stay under MBAV), FLMN to STR on 2022-06-06, SSSS to NSLR on 2026-07-01, CVLB to LFMD on 2021-02-22, IMMD to LFMD on 2018-06-25, VCKA to SCLX on 2022-11-11, CMII to ELRY on 2026-12-03, IPXG to ELRY on 2026-12-03, ETE to ET on 2018-10-22, ALIS to GVAI on 2026-12-11, UBNT to UI on 2019-08-20, JBT to JBTM on 2025-01-03, GBS to INBS on 2022-10-27, OGN.V to OGN on 2021-06-03, AZYO to ELUT on 2023-09-07, VTL to IMUX on 2019-04-15, AASP to AASE on 2026-12-14, DRQ to INVX on 2024-09-09, STPK to STEM on 2021-04-29, KIRK to TBHC on 2025-07-29, SJW to HTO on 2025-05-06, PGEUU to PCGU on 2020-07-06, EVSI to BEEM on 2020-09-15, CERC to AVTX on 2021-08-26, NRBO to MTVA on 2024-11-29, CPSI to TBRG on 2024-03-04, TBRG to RPAY on 2019-07-15 (prices stay under TBRG), PICO to VWTR on 2021-03-09, CBG to CBRE on 2018-04-30, AMTM.V to AMTM on 2024-09-30, OHRP to NBSE on 2019-07-16, GEMP to NRBO on 2019-12-31, GWAC to CIFR on 2021-08-30, AGAE to AIFA on 2026-05-27, BOWL to LUCK on 2024-12-12, CCCS to CCC on 2025-10-31, CCCAB to CCC on 2025-07-31, CCC to CLVT on 2021-02-01 (prices stay under CCC), ROCHU to PCT on 2020-07-22, CMPO to GPGI on 2026-01-23, LIII to LOCL on 2021-11-22, AMCI to ADN on 2021-02-05, AMCIU to ADN on 2019-01-28, GRIF to INDT on 2021-01-04, PASG to RMTX on 2026-11-25

### Overnight moves above 5x or below 0.2x (kept)

FTW 2024-08-07 995000.00x, TUP 2024-09-23 0.10x, NSTC 2024-04-15 0.01x, NSTC 2024-12-02 0.20x, NSTC 2025-01-06 0.04x, NSTC 2025-01-13 130.83x, INDV 2022-11-23 0.16x, INDV 2022-11-28 6.77x, TDW-WTB 2023-07-10 0.06x, TDW-WTB 2023-07-11 0.07x, TDW-WTB 2023-07-12 0.18x, TDW-WTB 2023-07-24 5.36x, TDW-WTB 2023-07-25 7.72x, TPST 2023-10-11 8.88x, GLTO 2025-10-07 6.71x, FPAY 2025-12-23 0.01x, FPAY 2025-12-24 0.18x, CWD 2025-09-09 20.93x, ACRS 2023-11-13 0.15x, RZLT 2025-12-11 0.11x, RELI 2021-02-09 0.16x, FRBK 2023-10-18 5.83x, FRBK 2023-12-11 0.11x, FRBK 2024-01-18 0.13x, FRBK 2024-04-29 0.08x, FRBK 2024-07-08 0.15x, FRBK 2024-08-06 0.07x, FRBK 2024-08-07 0.07x, ISPO 2022-02-17 0.11x, ISPO 2022-02-22 7.61x, ISPO 2022-02-25 0.10x, ISPO 2022-03-07 9.39x, ISPO 2022-06-13 9.90x, ISPO 2022-06-21 0.11x, ISPO 2022-06-28 9.98x, ISPO 2022-07-07 0.10x, ISPO 2022-07-08 9.74x, ISPO 2022-07-18 0.10x, ISPO 2022-07-19 10.24x, ISPO 2022-07-21 0.10x, ISPO 2022-07-25 9.92x, ISPO 2022-07-28 0.10x, ISPO 2022-08-11 10.20x, ISPO 2023-10-06 10.00x, KYNB 2023-06-26 0.20x, STAR 2019-07-05 0.10x, STAR 2019-07-11 9.96x, STAR 2019-07-23 0.10x, STAR 2019-07-25 10.01x, STAR 2019-07-26 0.10x, STAR 2019-08-15 9.99x, STAR 2019-08-16 0.10x, STAR 2019-08-26 10.06x, STAR 2019-08-29 0.10x, STAR 2019-09-04 10.00x, STAR 2019-09-11 0.10x, STAR 2019-11-04 10.01x, STAR 2019-11-25 0.10x, STAR 2019-11-27 9.97x, STAR 2019-11-29 0.10x, STAR 2019-12-03 9.96x, STAR 2019-12-04 0.10x, STAR 2020-03-16 9.12x, STAR 2020-06-04 0.10x, STAR 2020-06-11 9.28x, STAR 2020-06-12 0.11x, STAR 2020-06-24 9.86x, STAR 2020-08-10 0.10x, STAR 2020-08-18 9.93x, STAR 2020-08-25 0.10x, STAR 2020-08-26 9.98x, STAR 2020-11-09 0.11x, STAR 2022-09-20 9.83x, AATD 2026-12-21 0.18x, TWOU 2019-07-31 5.21x, TWOU 2020-05-15 0.10x, TWOU 2020-11-10 10.17x, TWOU 2020-11-17 0.10x, TWOU 2020-12-02 9.78x, TWOU 2020-12-07 0.10x, TWOU 2020-12-08 10.00x, TWOU 2020-12-09 0.10x, TWOU 2021-10-25 10.01x, TWOU 2023-08-17 10.17x, TWOU 2023-08-22 0.11x, TWOU 2023-08-25 10.10x, TWOU 2023-09-01 0.10x, TWOU 2023-09-05 9.88x, TWOU 2024-04-17 9.82x, TWOU 2024-05-03 0.11x, TWOU 2024-05-22 10.01x, IMUX 2018-09-12 0.09x, IMUX 2026-12-08 0.18x, HYFM 2026-08-03 5.76x, AVTX 2023-06-26 0.17x, NBSE 2018-01-05 0.20x, SQBG 2020-07-27 34.78x

## Limitations

- Delisted names come from screener rows marked not actively trading; the source is known to miss some failures and acquisitions.
- A delisted position is closed at the last available close. Losses after a move to OTC trading are not captured.
- Industry, sector and common-stock filters use FMP's current classification.
- Grades, earnings, income statements and insider filings are as FMP holds them today; restatements cannot be detected.
- Prices are split-adjusted, not dividend-adjusted, for stocks and SPY alike. Cash earns 0%.
- The portfolio view rebalances to equal weight daily without extra cost, and a variant with few open positions is concentrated.
- Trades overlap in time and are not independent; the mean per trade overstates how much evidence there is.
