# MarketLens research backtest

**DRY RUN on 20 hand-filtered symbols. These numbers check the mechanics only and say nothing about the strategies.**

Data 2018-01-02 to 2026-12-24; signals from 2019-01-01. Seed 20260101. Cost 0.2% per round trip.

EARNINGS is the rule as specified. **EARNINGS-B** is a second version, added after the dry run and before the full run: the 5% and 2x volume tests apply to the announcement date or the next day, whichever had more volume; the buy is still at the open after the next day.

## Verdict

- **TREND, stop none** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 3.93%; portfolio 11.81% a year vs SPY 14.59%.
- **TREND, stop -15%** does NOT beat SPY: mean excess per trade -1.42%; portfolio 3.23% a year vs SPY 14.59%.
- **EARNINGS, stop none** BEATS SPY on both measures: mean excess per trade 10.99%; portfolio 14.61% a year vs SPY 14.59%.
- **EARNINGS, stop -15%** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 5.16%; portfolio 8.81% a year vs SPY 14.59%.
- **EARNINGS-B, stop none** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 4.16%; portfolio 12.33% a year vs SPY 14.59%.
- **EARNINGS-B, stop -15%** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 0.40%; portfolio 11.09% a year vs SPY 14.59%.
- **ANALYSTS, stop none** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 3.43%; portfolio 5.66% a year vs SPY 14.59%.
- **ANALYSTS, stop -15%** does NOT clearly beat SPY (the two measures disagree): mean excess per trade 4.53%; portfolio 11.40% a year vs SPY 14.59%.

Survivorship bias remains in this universe and likely flatters results against SPY.

## Universe

| Item | Count |
|---|---|
| Screener rows, NYSE + NASDAQ | 8925 |
| After cleaning (US or unknown country, common stock) | 6841 |
| Sampled | 23 |
| Active with data (recent prices) | 15 |
| Delisted with data | 5 |
| - of which in the symbol-change list (renamed, company may continue) | 1 |
| - delisted with grades since 2018 | 5 |
| - delisted with earnings since 2018 | 5 |
| No price data since 2018 | 3 |
| No as-traded prices (never eligible) | 0 |
| Excluded: possible reused ticker | 2 |
| Skipped at profile (ADR, fund, non-US); not part of the sample | 0 |
| No profile | 0 |
| No grades since 2018 | 0 |
| No reported earnings since 2018 | 0 |

## Headline results without mixed ticker histories

Removes the trades of the 3 symbols with a ticker change inside their price history (listed at the end) from the strategies and the random control. The list includes plain renames as well as cases like MTCH/IAC. The TREND ranking itself is not recomputed.

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess | Portfolio CAGR / max DD | Random median excess | Beats random (excess) |
|---|---|---|---|---|---|---|---|---|---|---|
| TREND | none | 25 | 40.00% | 9.13% | -6.57% | 4.13% | 5.01% | 7.18% / -75.97% | -0.96% | 76% |
| TREND | -15% | 29 | 31.03% | 3.02% | -15.20% | 3.31% | -0.29% | 1.41% / -68.00% | -3.07% | 83% |
| EARNINGS | none | 18 | 66.67% | 13.49% | 9.99% | 2.08% | 11.41% | 15.85% / -59.98% | 3.15% | 76% |
| EARNINGS | -15% | 19 | 36.84% | 6.00% | -15.20% | 0.92% | 5.07% | 5.52% / -45.52% | 3.88% | 55% |
| EARNINGS-B | none | 29 | 58.62% | 7.73% | 6.19% | 2.81% | 4.92% | 11.18% / -59.79% | 0.49% | 72% |
| EARNINGS-B | -15% | 30 | 36.67% | 2.47% | -5.06% | 1.96% | 0.51% | 3.60% / -42.78% | -0.10% | 55% |
| ANALYSTS | none | 32 | 50.00% | 9.97% | 1.87% | 4.03% | 5.95% | 5.79% / -55.62% | 1.86% | 78% |
| ANALYSTS | -15% | 32 | 46.88% | 10.99% | -0.38% | 4.37% | 6.62% | 12.72% / -43.91% | -1.13% | 90% |

SPY buy and hold: 14.59% a year, max drawdown -34.10%.

## Trades: All

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 32 | 46.88% | 7.90% | -2.51% | 3.96% | 3.93% |
| TREND | -15% | 37 | 35.14% | 1.96% | -15.20% | 3.38% | -1.42% |
| EARNINGS | none | 20 | 65.00% | 12.99% | 9.99% | 2.00% | 10.99% |
| EARNINGS | -15% | 21 | 38.10% | 5.98% | -15.20% | 0.83% | 5.16% |
| EARNINGS-B | none | 34 | 58.82% | 6.93% | 5.54% | 2.77% | 4.16% |
| EARNINGS-B | -15% | 35 | 40.00% | 2.31% | -4.30% | 1.91% | 0.40% |
| ANALYSTS | none | 37 | 45.95% | 7.15% | -0.27% | 3.72% | 3.43% |
| ANALYSTS | -15% | 37 | 43.24% | 8.28% | -3.79% | 3.75% | 4.53% |

## Trades: 2019-2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 18 | 44.44% | 12.43% | -2.51% | 5.52% | 6.91% |
| TREND | -15% | 20 | 35.00% | 9.06% | -10.88% | 4.46% | 4.60% |
| EARNINGS | none | 7 | 57.14% | 4.71% | 2.10% | 0.54% | 4.17% |
| EARNINGS | -15% | 8 | 25.00% | -0.88% | -15.20% | 0.04% | -0.92% |
| EARNINGS-B | none | 18 | 61.11% | 1.46% | 4.86% | 2.70% | -1.24% |
| EARNINGS-B | -15% | 19 | 42.11% | -1.64% | -1.45% | 2.11% | -3.75% |
| ANALYSTS | none | 19 | 42.11% | -3.17% | -0.50% | 2.55% | -5.71% |
| ANALYSTS | -15% | 19 | 36.84% | -0.99% | -4.20% | 3.13% | -4.13% |

## Trades: 2024-2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 14 | 50.00% | 2.07% | -3.24% | 1.97% | 0.10% |
| TREND | -15% | 17 | 35.29% | -6.40% | -15.20% | 2.10% | -8.50% |
| EARNINGS | none | 13 | 69.23% | 17.45% | 25.14% | 2.79% | 14.66% |
| EARNINGS | -15% | 13 | 46.15% | 10.20% | -5.81% | 1.31% | 8.89% |
| EARNINGS-B | none | 16 | 56.25% | 13.08% | 19.40% | 2.86% | 10.23% |
| EARNINGS-B | -15% | 16 | 37.50% | 7.00% | -5.06% | 1.66% | 5.33% |
| ANALYSTS | none | 18 | 50.00% | 18.03% | 4.21% | 4.95% | 13.08% |
| ANALYSTS | -15% | 18 | 50.00% | 18.07% | 2.34% | 4.39% | 13.68% |

## Trades by entry year

### 2019

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 2 | 50.00% | 7.01% | 7.01% | 8.92% | -1.92% |
| TREND | -15% | 2 | 50.00% | 7.00% | 7.00% | 5.87% | 1.14% |
| EARNINGS | none | 0 | n/a | n/a | n/a | n/a | n/a |
| EARNINGS | -15% | 0 | n/a | n/a | n/a | n/a | n/a |
| EARNINGS-B | none | 5 | 60.00% | 0.40% | 4.79% | 3.64% | -3.24% |
| EARNINGS-B | -15% | 5 | 60.00% | 0.51% | 4.79% | 3.21% | -2.70% |
| ANALYSTS | none | 6 | 50.00% | -7.95% | -6.67% | -0.18% | -7.77% |
| ANALYSTS | -15% | 6 | 33.33% | -6.28% | -15.20% | 2.24% | -8.53% |

### 2020

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 3 | 66.67% | 55.40% | 8.93% | 12.11% | 43.29% |
| TREND | -15% | 4 | 50.00% | 36.92% | -5.66% | 9.50% | 27.43% |
| EARNINGS | none | 2 | 100.00% | 39.17% | 39.17% | 14.87% | 24.30% |
| EARNINGS | -15% | 2 | 50.00% | 29.10% | 29.10% | 8.78% | 20.32% |
| EARNINGS-B | none | 3 | 66.67% | -4.40% | 4.94% | 9.37% | -13.77% |
| EARNINGS-B | -15% | 3 | 33.33% | -7.40% | -15.20% | 5.57% | -12.97% |
| ANALYSTS | none | 3 | 66.67% | 3.31% | 8.14% | 10.51% | -7.21% |
| ANALYSTS | -15% | 3 | 66.67% | 6.55% | 8.14% | 10.11% | -3.56% |

### 2021

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 4 | 25.00% | -6.37% | -6.95% | 7.23% | -13.60% |
| TREND | -15% | 4 | 0.00% | -13.70% | -15.20% | 3.64% | -17.34% |
| EARNINGS | none | 0 | n/a | n/a | n/a | n/a | n/a |
| EARNINGS | -15% | 0 | n/a | n/a | n/a | n/a | n/a |
| EARNINGS-B | none | 1 | 100.00% | 22.64% | 22.64% | 7.42% | 15.22% |
| EARNINGS-B | -15% | 1 | 100.00% | 22.64% | 22.64% | 7.42% | 15.22% |
| ANALYSTS | none | 7 | 42.86% | 4.87% | -0.27% | 4.08% | 0.79% |
| ANALYSTS | -15% | 7 | 42.86% | 4.46% | -0.27% | 3.22% | 1.25% |

### 2022

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 5 | 20.00% | 0.54% | -13.72% | -2.22% | 2.77% |
| TREND | -15% | 6 | 16.67% | 1.34% | -15.20% | -0.38% | 1.73% |
| EARNINGS | none | 3 | 33.33% | -7.35% | -9.96% | -7.51% | 0.16% |
| EARNINGS | -15% | 3 | 0.00% | -15.30% | -15.20% | -7.43% | -7.86% |
| EARNINGS-B | none | 5 | 60.00% | 6.58% | 6.31% | -4.89% | 11.47% |
| EARNINGS-B | -15% | 5 | 20.00% | -4.02% | -15.20% | -5.57% | 1.55% |
| ANALYSTS | none | 0 | n/a | n/a | n/a | n/a | n/a |
| ANALYSTS | -15% | 0 | n/a | n/a | n/a | n/a | n/a |

### 2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 4 | 75.00% | 16.57% | 8.43% | 6.82% | 9.75% |
| TREND | -15% | 4 | 75.00% | 16.57% | 8.43% | 6.82% | 9.75% |
| EARNINGS | none | 2 | 50.00% | -11.64% | -11.64% | -1.71% | -9.94% |
| EARNINGS | -15% | 3 | 33.33% | -6.44% | -15.20% | 1.69% | -8.13% |
| EARNINGS-B | none | 4 | 50.00% | -4.51% | 0.59% | 4.83% | -9.34% |
| EARNINGS-B | -15% | 5 | 40.00% | -2.81% | -0.93% | 5.56% | -8.37% |
| ANALYSTS | none | 3 | 0.00% | -18.82% | -18.77% | -3.54% | -15.28% |
| ANALYSTS | -15% | 3 | 0.00% | -10.69% | -15.20% | -2.25% | -8.44% |

### 2024

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 4 | 75.00% | -7.24% | 1.21% | 1.89% | -9.14% |
| TREND | -15% | 4 | 75.00% | -1.39% | 1.21% | 1.59% | -2.98% |
| EARNINGS | none | 2 | 50.00% | 9.28% | 9.28% | 4.38% | 4.89% |
| EARNINGS | -15% | 2 | 50.00% | 9.28% | 9.28% | 4.38% | 4.89% |
| EARNINGS-B | none | 3 | 33.33% | 2.71% | -5.81% | 4.19% | -1.47% |
| EARNINGS-B | -15% | 3 | 33.33% | 1.68% | -5.81% | 4.26% | -2.59% |
| ANALYSTS | none | 7 | 57.14% | 35.37% | 8.47% | 6.20% | 29.17% |
| ANALYSTS | -15% | 7 | 57.14% | 33.54% | 8.47% | 5.23% | 28.31% |

### 2025

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 5 | 40.00% | -2.37% | -7.49% | 2.48% | -4.84% |
| TREND | -15% | 5 | 40.00% | -2.18% | -15.20% | 2.82% | -5.00% |
| EARNINGS | none | 1 | 100.00% | 57.88% | 57.88% | 0.06% | 57.83% |
| EARNINGS | -15% | 1 | 100.00% | 57.88% | 57.88% | 0.06% | 57.83% |
| EARNINGS-B | none | 2 | 50.00% | 27.51% | 27.51% | 3.81% | 23.70% |
| EARNINGS-B | -15% | 2 | 50.00% | 27.51% | 27.51% | 3.81% | 23.70% |
| ANALYSTS | none | 4 | 25.00% | -6.08% | -11.29% | 5.89% | -11.97% |
| ANALYSTS | -15% | 4 | 25.00% | -5.76% | -11.06% | 5.90% | -11.66% |

### 2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 5 | 40.00% | 13.94% | -6.91% | 1.51% | 12.43% |
| TREND | -15% | 8 | 12.50% | -11.54% | -15.20% | 1.90% | -13.44% |
| EARNINGS | none | 10 | 70.00% | 15.04% | 26.03% | 2.75% | 12.29% |
| EARNINGS | -15% | 10 | 40.00% | 5.62% | -15.20% | 0.82% | 4.80% |
| EARNINGS-B | none | 11 | 63.64% | 13.28% | 25.14% | 2.32% | 10.97% |
| EARNINGS-B | -15% | 11 | 36.36% | 4.72% | -15.20% | 0.57% | 4.15% |
| ANALYSTS | none | 7 | 57.14% | 14.46% | 16.58% | 3.16% | 11.30% |
| ANALYSTS | -15% | 7 | 57.14% | 16.21% | 16.58% | 2.70% | 13.51% |

## Without the best outcomes

| Strategy | Stop | Mean | Without best 1% of trades | Without 3 best symbols | Symbols removed |
|---|---|---|---|---|---|
| TREND | none | 7.90% | 2.49% | -8.46% | XPEL, AAOI, EME |
| TREND | -15% | 1.96% | -2.86% | -7.29% | XPEL, EME, FORG |
| EARNINGS | none | 12.99% | 9.64% | 6.68% | HUN, XPEL, BLZE |
| EARNINGS | -15% | 5.98% | 2.45% | -2.40% | XPEL, HUN, BLZE |
| EARNINGS-B | none | 6.93% | 4.82% | 3.84% | HUN, BLZE, PGNY |
| EARNINGS-B | -15% | 2.31% | 0.12% | -1.94% | HUN, BLZE, EME |
| ANALYSTS | none | 7.15% | 1.22% | -2.82% | AAOI, WTTR, FOCS |
| ANALYSTS | -15% | 8.28% | 2.39% | -1.07% | AAOI, WTTR, FOCS |

## Portfolio view

Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown.

| Year | SPY | TREND | TREND stop | EARNINGS | EARNINGS stop | EARNINGS-B | EARNINGS-B stop | ANALYSTS | ANALYSTS stop |
|---|---|---|---|---|---|---|---|---|---|
| 2019 | 28.79% / -6.62% | 14.82% / -27.16% | 21.87% / -27.16% | 0.00% / 0.00% | 0.00% / 0.00% | 19.06% / -15.75% | 20.80% / -19.62% | -10.12% / -25.39% | -22.03% / -29.85% |
| 2020 | 16.16% / -34.10% | 79.11% / -36.76% | 47.97% / -40.35% | 61.92% / -20.76% | 30.88% / -21.79% | -30.40% / -59.79% | -16.42% / -27.03% | -30.33% / -48.55% | 9.10% / -29.70% |
| 2021 | 27.04% / -5.42% | -3.25% / -41.90% | -11.10% / -41.93% | 12.27% / -19.69% | 12.27% / -19.69% | 22.60% / -16.96% | 22.60% / -16.96% | 39.18% / -18.67% | 42.60% / -18.92% |
| 2022 | -19.48% / -25.36% | -11.70% / -38.35% | -20.52% / -41.21% | -14.46% / -28.07% | -30.73% / -30.73% | 20.56% / -29.81% | 0.50% / -40.01% | 12.82% / -13.81% | 12.82% / -13.81% |
| 2023 | 24.29% / -10.29% | 97.90% / -34.90% | 97.90% / -34.90% | -23.77% / -28.53% | -20.08% / -23.64% | -21.86% / -28.53% | -7.75% / -16.11% | -20.43% / -41.86% | -20.12% / -28.53% |
| 2024 | 23.30% / -8.41% | -43.19% / -67.83% | -21.62% / -55.61% | 16.99% / -17.00% | 16.99% / -17.00% | 6.49% / -24.78% | 2.73% / -27.43% | 50.42% / -17.18% | 57.57% / -17.18% |
| 2025 | 16.35% / -19.00% | -28.40% / -48.25% | -30.90% / -46.37% | 19.88% / -14.15% | 19.88% / -14.15% | 16.46% / -16.64% | 16.46% / -16.64% | -13.72% / -30.57% | -12.63% / -29.70% |
| 2026 | 8.55% / -11.62% | 72.22% / -45.74% | -5.65% / -49.84% | 78.50% / -59.98% | 71.93% / -36.45% | 113.02% / -52.24% | 68.47% / -37.73% | 52.80% / -32.58% | 57.16% / -33.01% |
| Per year (CAGR) / max DD | 14.59% / -34.10% | 11.81% / -72.19% | 3.23% / -65.86% | 14.61% / -59.98% | 8.81% / -49.89% | 12.33% / -59.79% | 11.09% / -40.01% | 5.66% / -48.55% | 11.40% / -38.15% |
| Average open positions | 1 | 1.4 | 1.2 | 0.6 | 0.3 | 1.0 | 0.7 | 1.1 | 0.9 |

## Against the random control

100 seeds. Same number of entries per month and same holding periods, random eligible stock and day. With the stop, the control holds for the period the strategy had planned before stopping and takes the same stop. "Beats" is the share of random runs the strategy is above.

| Strategy | Stop | Period | Measure | Strategy value | Random median | Random 5th-95th | Beats |
|---|---|---|---|---|---|---|---|
| TREND | none | All | Mean return | 7.90% | 2.38% | -4.50% to 19.38% | 78% |
| TREND | none | All | Mean excess | 3.93% | -1.06% | -8.09% to 16.01% | 77% |
| TREND | none | 2019-2023 | Mean return | 12.43% | 1.68% | -7.86% to 31.43% | 78% |
| TREND | none | 2019-2023 | Mean excess | 6.91% | -3.49% | -12.62% to 25.83% | 78% |
| TREND | none | 2024-2026 | Mean return | 2.07% | 1.85% | -5.79% to 13.83% | 51% |
| TREND | none | 2024-2026 | Mean excess | 0.10% | 0.13% | -7.50% to 12.35% | 49% |
| TREND | -15% | All | Mean return | 1.96% | -1.21% | -5.71% to 5.49% | 82% |
| TREND | -15% | All | Mean excess | -1.42% | -3.19% | -6.87% to 2.17% | 72% |
| TREND | -15% | 2019-2023 | Mean return | 9.06% | -0.06% | -6.48% to 7.11% | 96% |
| TREND | -15% | 2019-2023 | Mean excess | 4.60% | -3.24% | -8.65% to 4.73% | 94% |
| TREND | -15% | 2024-2026 | Mean return | -6.40% | -1.46% | -8.01% to 5.40% | 14% |
| TREND | -15% | 2024-2026 | Mean excess | -8.50% | -3.28% | -9.75% to 3.67% | 8% |
| EARNINGS | none | All | Mean return | 12.99% | 5.28% | -2.79% to 21.17% | 77% |
| EARNINGS | none | All | Mean excess | 10.99% | 3.22% | -5.37% to 18.66% | 77% |
| EARNINGS | none | 2019-2023 | Mean return | 4.71% | 7.01% | -5.10% to 22.50% | 38% |
| EARNINGS | none | 2019-2023 | Mean excess | 4.17% | 4.33% | -7.75% to 18.53% | 50% |
| EARNINGS | none | 2024-2026 | Mean return | 17.45% | 3.56% | -6.22% to 27.47% | 82% |
| EARNINGS | none | 2024-2026 | Mean excess | 14.66% | 1.54% | -8.61% to 24.65% | 81% |
| EARNINGS | -15% | All | Mean return | 5.98% | 5.42% | -3.07% to 21.43% | 54% |
| EARNINGS | -15% | All | Mean excess | 5.16% | 3.59% | -4.14% to 18.07% | 57% |
| EARNINGS | -15% | 2019-2023 | Mean return | -0.88% | 3.62% | -4.66% to 15.71% | 20% |
| EARNINGS | -15% | 2019-2023 | Mean excess | -0.92% | 1.38% | -6.83% to 13.44% | 36% |
| EARNINGS | -15% | 2024-2026 | Mean return | 10.20% | 4.91% | -4.59% to 30.84% | 66% |
| EARNINGS | -15% | 2024-2026 | Mean excess | 8.89% | 4.02% | -5.73% to 29.49% | 66% |
| EARNINGS-B | none | All | Mean return | 6.93% | 2.15% | -2.91% to 12.97% | 76% |
| EARNINGS-B | none | All | Mean excess | 4.16% | -0.23% | -6.08% to 10.18% | 76% |
| EARNINGS-B | none | 2019-2023 | Mean return | 1.46% | -0.46% | -7.15% to 6.75% | 68% |
| EARNINGS-B | none | 2019-2023 | Mean excess | -1.24% | -2.75% | -9.87% to 4.15% | 63% |
| EARNINGS-B | none | 2024-2026 | Mean return | 13.08% | 5.35% | -5.37% to 25.93% | 77% |
| EARNINGS-B | none | 2024-2026 | Mean excess | 10.23% | 2.85% | -8.25% to 23.84% | 77% |
| EARNINGS-B | -15% | All | Mean return | 2.31% | 1.17% | -5.28% to 10.34% | 62% |
| EARNINGS-B | -15% | All | Mean excess | 0.40% | -0.62% | -6.31% to 9.00% | 60% |
| EARNINGS-B | -15% | 2019-2023 | Mean return | -1.64% | -1.08% | -7.75% to 6.46% | 42% |
| EARNINGS-B | -15% | 2019-2023 | Mean excess | -3.75% | -2.66% | -9.04% to 4.66% | 35% |
| EARNINGS-B | -15% | 2024-2026 | Mean return | 7.00% | 3.22% | -6.69% to 25.17% | 65% |
| EARNINGS-B | -15% | 2024-2026 | Mean excess | 5.33% | 0.88% | -8.00% to 22.30% | 66% |
| ANALYSTS | none | All | Mean return | 7.15% | 6.79% | -1.34% to 14.36% | 53% |
| ANALYSTS | none | All | Mean excess | 3.43% | 2.36% | -5.76% to 9.64% | 58% |
| ANALYSTS | none | 2019-2023 | Mean return | -3.17% | 0.97% | -6.55% to 10.34% | 13% |
| ANALYSTS | none | 2019-2023 | Mean excess | -5.71% | -1.82% | -9.08% to 6.87% | 15% |
| ANALYSTS | none | 2024-2026 | Mean return | 18.03% | 10.78% | 0.35% to 25.21% | 76% |
| ANALYSTS | none | 2024-2026 | Mean excess | 13.08% | 5.28% | -4.52% to 19.53% | 78% |
| ANALYSTS | -15% | All | Mean return | 8.28% | 2.76% | -2.71% to 11.91% | 83% |
| ANALYSTS | -15% | All | Mean excess | 4.53% | -0.55% | -6.17% to 8.03% | 83% |
| ANALYSTS | -15% | 2019-2023 | Mean return | -0.99% | -1.24% | -7.28% to 6.93% | 52% |
| ANALYSTS | -15% | 2019-2023 | Mean excess | -4.13% | -3.76% | -9.43% to 4.25% | 47% |
| ANALYSTS | -15% | 2024-2026 | Mean return | 18.07% | 6.20% | -3.59% to 22.21% | 86% |
| ANALYSTS | -15% | 2024-2026 | Mean excess | 13.68% | 1.40% | -7.75% to 16.85% | 86% |

Random entries that could not be placed (all runs): 0.

## Look-ahead test

All data after each cutoff was deleted and the strategies re-run; entries and exits up to the cutoff must be identical.

| Cutoff | Strategy | Stop | Entries compared | Exits compared | Identical |
|---|---|---|---|---|---|
| 2020-06-30 | TREND | none | 3 | 3 | yes |
| 2020-06-30 | TREND | -15% | 3 | 3 | yes |
| 2020-06-30 | EARNINGS | none | 1 | 0 | yes |
| 2020-06-30 | EARNINGS | -15% | 1 | 1 | yes |
| 2020-06-30 | EARNINGS-B | none | 8 | 6 | yes |
| 2020-06-30 | EARNINGS-B | -15% | 8 | 7 | yes |
| 2020-06-30 | ANALYSTS | none | 7 | 6 | yes |
| 2020-06-30 | ANALYSTS | -15% | 7 | 6 | yes |
| 2022-03-15 | TREND | none | 11 | 10 | yes |
| 2022-03-15 | TREND | -15% | 12 | 11 | yes |
| 2022-03-15 | EARNINGS | none | 2 | 2 | yes |
| 2022-03-15 | EARNINGS | -15% | 2 | 2 | yes |
| 2022-03-15 | EARNINGS-B | none | 10 | 9 | yes |
| 2022-03-15 | EARNINGS-B | -15% | 10 | 9 | yes |
| 2022-03-15 | ANALYSTS | none | 16 | 15 | yes |
| 2022-03-15 | ANALYSTS | -15% | 16 | 15 | yes |
| 2024-09-30 | TREND | none | 20 | 19 | yes |
| 2024-09-30 | TREND | -15% | 22 | 21 | yes |
| 2024-09-30 | EARNINGS | none | 8 | 7 | yes |
| 2024-09-30 | EARNINGS | -15% | 9 | 8 | yes |
| 2024-09-30 | EARNINGS-B | none | 20 | 19 | yes |
| 2024-09-30 | EARNINGS-B | -15% | 21 | 20 | yes |
| 2024-09-30 | ANALYSTS | none | 26 | 22 | yes |
| 2024-09-30 | ANALYSTS | -15% | 26 | 22 | yes |

## Exits caused by missing data

| Strategy | Stop | Closed at last price (delisted) | Still open at end of data |
|---|---|---|---|
| TREND | none | 1 | 1 |
| TREND | -15% | 1 | 0 |
| EARNINGS | none | 0 | 2 |
| EARNINGS | -15% | 0 | 1 |
| EARNINGS-B | none | 0 | 2 |
| EARNINGS-B | -15% | 0 | 1 |
| ANALYSTS | none | 0 | 1 |
| ANALYSTS | -15% | 0 | 0 |

## Limitations and data gaps

- **Survivorship bias remains and likely flatters results against SPY.** Delisted names come from screener rows marked not actively trading, because our FMP plan only returns the 100 latest delisted companies. The source is known to miss some failures and acquisitions.
- The random control draws from the same universe, so strategy-versus-random is less affected than strategy-versus-SPY.
- A delisted position is closed at the last available close. Real losses after a move to OTC trading are not captured.
- Sector, industry and the common-stock filters use FMP's current classification, not the one on the signal date.
- Grades and earnings are as FMP holds them today; later corrections or revised estimates cannot be detected.
- The earnings reaction day is always the first session after the announcement date, as specified. For pre-market reporters the move on the announcement date itself is missed.
- Prices are split-adjusted, not dividend-adjusted, for both stocks and SPY, so dividends are left out of every return.
- SPY comparison uses the same open or close as the trade (the close for intraday stops) with no cost. The stop fills at exactly -15% unless the day opens below it.
- TREND needs 252 earlier sessions, so its first entries are in February 2019.
- Trades overlap in time and are not independent; the mean per trade overstates how much evidence there is.
- Reused-ticker exclusion looks at each symbol's whole history. It is data cleaning, not a trading rule, but it can drop a real company that had a long halt.

### Symbols with no price data

SPNC, GI, TLMR

### Excluded as possible reused tickers

- RGF: no prices from 2025-02-11 to 2025-06-11
- GRYP: prices start 2018-02-26, before the current company's IPO date 2024-02-09, with a ticker change near that date

### Ticker changes inside the price history (kept; check by hand)

Prices before the change may belong to a predecessor, while grades and earnings may not match it.

NSCO to CTOS on 2021-04-05, CIC to CTOS on 2019-08-05, IAC to MTCH on 2020-07-01, MCAC to PLBY on 2021-02-11, MCACU to PLBY on 2020-09-02

### Overnight moves above 5x or below 0.2x (kept; check by hand)

HGEN 2023-10-19 0.03x, HGEN 2023-10-31 0.15x, HGEN 2023-11-01 0.15x, HGEN 2023-12-07 0.17x, HGEN 2024-01-19 0.10x, HGEN 2024-01-23 10.00x
