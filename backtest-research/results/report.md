# MarketLens research backtest

Data 2018-01-02 to 2026-12-24; signals from 2019-01-01. Seed 20260101. Cost 0.2% per round trip.

EARNINGS is the rule as specified. **EARNINGS-B** is a second version, added after the dry run and before the full run: the 5% and 2x volume tests apply to the announcement date or the next day, whichever had more volume; the buy is still at the open after the next day.

## Verdict

- **TREND, stop none** is above SPY on full-period averages only: NOT a robust win. Mean excess per trade 3.29% (2019-2023 -1.09%, 2024-2026 11.26%, without best 1% -3.17%); portfolio 17.31% a year, max drawdown -46.99%, vs SPY 14.59% and -34.10%.
- **TREND, stop -15%** does NOT clearly beat SPY (the two measures disagree). Mean excess per trade 1.90% (2019-2023 -0.82%, 2024-2026 6.63%, without best 1% -3.68%); portfolio 13.13% a year, max drawdown -52.13%, vs SPY 14.59% and -34.10%.
- **EARNINGS, stop none** is above SPY on full-period averages only: NOT a robust win. Mean excess per trade 0.80% (2019-2023 -0.53%, 2024-2026 2.55%, without best 1% -0.66%); portfolio 16.23% a year, max drawdown -41.10%, vs SPY 14.59% and -34.10%.
- **EARNINGS, stop -15%** does NOT beat SPY. Mean excess per trade -0.27% (2019-2023 -1.13%, 2024-2026 0.85%, without best 1% -1.51%); portfolio 5.33% a year, max drawdown -53.76%, vs SPY 14.59% and -34.10%.
- **EARNINGS-B, stop none** does NOT beat SPY. Mean excess per trade -0.58% (2019-2023 -1.32%, 2024-2026 0.40%, without best 1% -1.89%); portfolio 11.67% a year, max drawdown -44.70%, vs SPY 14.59% and -34.10%.
- **EARNINGS-B, stop -15%** does NOT beat SPY. Mean excess per trade -1.34% (2019-2023 -1.81%, 2024-2026 -0.71%, without best 1% -2.43%); portfolio -0.69% a year, max drawdown -55.70%, vs SPY 14.59% and -34.10%.
- **ANALYSTS, stop none** does NOT beat SPY. Mean excess per trade -0.11% (2019-2023 -0.68%, 2024-2026 0.85%, without best 1% -1.25%); portfolio 11.34% a year, max drawdown -46.07%, vs SPY 14.59% and -34.10%.
- **ANALYSTS, stop -15%** does NOT beat SPY. Mean excess per trade -0.28% (2019-2023 -0.81%, 2024-2026 0.59%, without best 1% -1.44%); portfolio 6.02% a year, max drawdown -49.02%, vs SPY 14.59% and -34.10%.

Survivorship bias remains in this universe and likely flatters results against SPY.

## Universe

| Item | Count |
|---|---|
| Screener rows, NYSE + NASDAQ | 8925 |
| After cleaning (US or unknown country, common stock) | 6841 |
| Sampled | 800 |
| Active with data (recent prices) | 448 |
| Delisted with data | 288 |
| - of which in the symbol-change list (renamed, company may continue) | 76 |
| - delisted with grades since 2018 | 134 |
| - delisted with earnings since 2018 | 222 |
| No price data since 2018 | 29 |
| No as-traded prices (never eligible) | 0 |
| Excluded: possible reused ticker | 35 |
| Skipped at profile (ADR, fund, non-US); not part of the sample | 5 |
| No profile | 3 |
| No grades since 2018 | 218 |
| No reported earnings since 2018 | 86 |

## Headline results without mixed ticker histories

Removes the trades of the 118 symbols with a ticker change inside their price history (listed at the end) from the strategies and the random control. The list includes plain renames as well as cases like MTCH/IAC. The TREND ranking itself is not recomputed.

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess | Portfolio CAGR / max DD | Random median excess | Beats random (excess) |
|---|---|---|---|---|---|---|---|---|---|---|
| TREND | none | 452 | 37.39% | 11.14% | -7.53% | 5.65% | 5.49% | 19.82% / -42.40% | -0.83% | 99% |
| TREND | -15% | 582 | 29.21% | 7.36% | -15.20% | 4.07% | 3.30% | 15.26% / -44.31% | -0.78% | 100% |
| EARNINGS | none | 483 | 54.45% | 3.76% | 1.97% | 2.95% | 0.81% | 16.90% / -41.81% | -0.52% | 84% |
| EARNINGS | -15% | 489 | 44.99% | 2.02% | -3.22% | 2.26% | -0.24% | 6.90% / -46.44% | -0.61% | 69% |
| EARNINGS-B | none | 712 | 52.25% | 2.48% | 1.00% | 2.95% | -0.47% | 12.88% / -44.79% | -0.68% | 58% |
| EARNINGS-B | -15% | 726 | 44.21% | 1.07% | -3.23% | 2.28% | -1.20% | 1.45% / -47.52% | -0.62% | 24% |
| ANALYSTS | none | 896 | 53.13% | 2.73% | 0.91% | 2.90% | -0.17% | 9.90% / -46.79% | -0.28% | 55% |
| ANALYSTS | -15% | 915 | 47.87% | 2.21% | -0.45% | 2.48% | -0.27% | 5.55% / -52.00% | -0.21% | 45% |

SPY buy and hold: 14.59% a year, max drawdown -34.10%.

## Trades: All

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 541 | 36.60% | 9.01% | -7.63% | 5.72% | 3.29% |
| TREND | -15% | 718 | 28.13% | 5.74% | -15.20% | 3.84% | 1.90% |
| EARNINGS | none | 552 | 53.80% | 3.85% | 1.50% | 3.05% | 0.80% |
| EARNINGS | -15% | 561 | 44.39% | 2.00% | -3.36% | 2.26% | -0.27% |
| EARNINGS-B | none | 824 | 51.94% | 2.46% | 0.92% | 3.03% | -0.58% |
| EARNINGS-B | -15% | 841 | 43.64% | 0.91% | -3.57% | 2.24% | -1.34% |
| ANALYSTS | none | 975 | 53.33% | 2.82% | 0.92% | 2.93% | -0.11% |
| ANALYSTS | -15% | 996 | 48.19% | 2.21% | -0.43% | 2.49% | -0.28% |

## Trades: 2019-2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 349 | 34.96% | 4.51% | -8.95% | 5.60% | -1.09% |
| TREND | -15% | 456 | 28.07% | 3.17% | -15.20% | 3.99% | -0.82% |
| EARNINGS | none | 314 | 54.46% | 2.10% | 1.72% | 2.63% | -0.53% |
| EARNINGS | -15% | 318 | 45.60% | 0.88% | -3.29% | 2.01% | -1.13% |
| EARNINGS-B | none | 467 | 53.10% | 1.40% | 1.23% | 2.72% | -1.32% |
| EARNINGS-B | -15% | 479 | 45.51% | 0.46% | -3.02% | 2.26% | -1.81% |
| ANALYSTS | none | 608 | 54.11% | 2.24% | 1.14% | 2.92% | -0.68% |
| ANALYSTS | -15% | 621 | 48.79% | 1.73% | -0.27% | 2.54% | -0.81% |

## Trades: 2024-2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 192 | 39.58% | 17.18% | -5.35% | 5.93% | 11.26% |
| TREND | -15% | 262 | 28.24% | 10.20% | -15.20% | 3.57% | 6.63% |
| EARNINGS | none | 238 | 52.94% | 6.17% | 0.95% | 3.61% | 2.55% |
| EARNINGS | -15% | 243 | 42.80% | 3.45% | -3.43% | 2.60% | 0.85% |
| EARNINGS-B | none | 357 | 50.42% | 3.83% | 0.19% | 3.44% | 0.40% |
| EARNINGS-B | -15% | 362 | 41.16% | 1.50% | -4.08% | 2.22% | -0.71% |
| ANALYSTS | none | 367 | 52.04% | 3.79% | 0.49% | 2.94% | 0.85% |
| ANALYSTS | -15% | 375 | 47.20% | 3.01% | -1.26% | 2.42% | 0.59% |

## Trades by entry year

### 2019

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 65 | 30.77% | -1.16% | -9.72% | 1.40% | -2.56% |
| TREND | -15% | 70 | 24.29% | -2.85% | -15.20% | 1.09% | -3.94% |
| EARNINGS | none | 60 | 63.33% | 3.21% | 3.11% | 4.92% | -1.71% |
| EARNINGS | -15% | 60 | 60.00% | 3.78% | 2.15% | 4.43% | -0.65% |
| EARNINGS-B | none | 105 | 60.00% | 1.98% | 3.00% | 4.53% | -2.55% |
| EARNINGS-B | -15% | 105 | 58.10% | 3.27% | 2.33% | 4.31% | -1.04% |
| ANALYSTS | none | 123 | 52.85% | -0.62% | 0.75% | 2.91% | -3.53% |
| ANALYSTS | -15% | 125 | 49.60% | 0.00% | -0.20% | 3.15% | -3.15% |

### 2020

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 65 | 53.85% | 43.68% | 5.75% | 14.97% | 28.71% |
| TREND | -15% | 89 | 42.70% | 33.88% | -7.63% | 13.04% | 20.84% |
| EARNINGS | none | 50 | 58.00% | 4.94% | 4.75% | 3.87% | 1.08% |
| EARNINGS | -15% | 50 | 44.00% | -0.46% | -9.99% | 1.90% | -2.36% |
| EARNINGS-B | none | 72 | 61.11% | 6.10% | 5.44% | 3.85% | 2.25% |
| EARNINGS-B | -15% | 74 | 48.65% | 1.92% | -1.16% | 2.70% | -0.78% |
| ANALYSTS | none | 148 | 64.86% | 8.83% | 8.13% | 4.33% | 4.50% |
| ANALYSTS | -15% | 150 | 60.00% | 8.92% | 7.16% | 3.92% | 5.00% |

### 2021

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 68 | 29.41% | -11.99% | -9.67% | 4.41% | -16.40% |
| TREND | -15% | 103 | 22.33% | -8.93% | -15.20% | 1.55% | -10.48% |
| EARNINGS | none | 47 | 42.55% | -1.37% | -2.80% | 1.14% | -2.51% |
| EARNINGS | -15% | 47 | 36.17% | -1.28% | -5.77% | 0.81% | -2.09% |
| EARNINGS-B | none | 69 | 43.48% | -1.46% | -4.10% | 2.01% | -3.47% |
| EARNINGS-B | -15% | 70 | 38.57% | -1.57% | -5.71% | 1.33% | -2.90% |
| ANALYSTS | none | 133 | 56.39% | 3.19% | 1.55% | 4.00% | -0.81% |
| ANALYSTS | -15% | 135 | 51.85% | 2.31% | 0.88% | 3.32% | -1.01% |

### 2022

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 66 | 27.27% | -4.86% | -10.24% | -2.23% | -2.63% |
| TREND | -15% | 90 | 22.22% | -4.90% | -15.20% | -2.58% | -2.32% |
| EARNINGS | none | 73 | 42.47% | -3.48% | -4.40% | -2.91% | -0.57% |
| EARNINGS | -15% | 74 | 24.32% | -5.62% | -15.20% | -3.15% | -2.47% |
| EARNINGS-B | none | 102 | 39.22% | -4.22% | -4.73% | -3.13% | -1.09% |
| EARNINGS-B | -15% | 107 | 23.36% | -6.49% | -15.20% | -2.86% | -3.63% |
| ANALYSTS | none | 79 | 39.24% | -4.54% | -3.52% | -3.80% | -0.74% |
| ANALYSTS | -15% | 81 | 30.86% | -5.79% | -15.20% | -3.42% | -2.37% |

### 2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 85 | 34.12% | -0.62% | -9.47% | 8.70% | -9.32% |
| TREND | -15% | 104 | 28.85% | -0.08% | -15.20% | 6.29% | -6.37% |
| EARNINGS | none | 84 | 63.10% | 6.38% | 7.88% | 5.90% | 0.49% |
| EARNINGS | -15% | 87 | 59.77% | 6.35% | 7.36% | 5.43% | 0.92% |
| EARNINGS-B | none | 119 | 59.66% | 4.53% | 5.83% | 5.88% | -1.35% |
| EARNINGS-B | -15% | 123 | 56.10% | 4.37% | 4.82% | 5.25% | -0.88% |
| ANALYSTS | none | 125 | 49.60% | 0.51% | -0.02% | 4.34% | -3.83% |
| ANALYSTS | -15% | 130 | 43.08% | -0.82% | -2.32% | 3.24% | -4.07% |

### 2024

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 64 | 32.81% | 7.01% | -8.25% | 6.66% | 0.35% |
| TREND | -15% | 81 | 25.93% | 3.41% | -15.20% | 4.83% | -1.41% |
| EARNINGS | none | 74 | 55.41% | 8.92% | 2.80% | 3.65% | 5.27% |
| EARNINGS | -15% | 76 | 51.32% | 6.02% | 0.44% | 3.13% | 2.89% |
| EARNINGS-B | none | 108 | 50.00% | 5.64% | -0.04% | 3.80% | 1.84% |
| EARNINGS-B | -15% | 110 | 46.36% | 3.31% | -0.90% | 3.11% | 0.21% |
| ANALYSTS | none | 125 | 52.00% | 5.53% | 0.41% | 3.93% | 1.60% |
| ANALYSTS | -15% | 127 | 48.82% | 4.73% | -0.32% | 3.51% | 1.22% |

### 2025

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 74 | 50.00% | 42.96% | 1.02% | 8.09% | 34.87% |
| TREND | -15% | 105 | 33.33% | 25.70% | -15.20% | 4.47% | 21.23% |
| EARNINGS | none | 81 | 59.26% | 11.31% | 4.05% | 4.68% | 6.63% |
| EARNINGS | -15% | 83 | 43.37% | 6.52% | -3.16% | 3.40% | 3.11% |
| EARNINGS-B | none | 115 | 57.39% | 8.05% | 4.05% | 4.32% | 3.73% |
| EARNINGS-B | -15% | 117 | 45.30% | 4.98% | -2.85% | 2.83% | 2.15% |
| ANALYSTS | none | 126 | 53.17% | 3.86% | 0.76% | 2.81% | 1.05% |
| ANALYSTS | -15% | 131 | 46.56% | 2.81% | -1.91% | 2.26% | 0.55% |

### 2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 54 | 33.33% | -6.08% | -11.24% | 2.10% | -8.18% |
| TREND | -15% | 76 | 23.68% | -3.98% | -15.20% | 1.00% | -4.98% |
| EARNINGS | none | 83 | 44.58% | -1.31% | -5.64% | 2.55% | -3.86% |
| EARNINGS | -15% | 84 | 34.52% | -1.90% | -15.20% | 1.33% | -3.22% |
| EARNINGS-B | none | 134 | 44.78% | -1.23% | -2.73% | 2.39% | -3.62% |
| EARNINGS-B | -15% | 135 | 33.33% | -2.99% | -15.20% | 0.96% | -3.95% |
| ANALYSTS | none | 116 | 50.86% | 1.83% | 0.23% | 2.01% | -0.18% |
| ANALYSTS | -15% | 117 | 46.15% | 1.36% | -1.65% | 1.40% | -0.04% |

## Without the best outcomes

| Strategy | Stop | Mean | Without best 1% of trades | Without 3 best symbols | Symbols removed |
|---|---|---|---|---|---|
| TREND | none | 9.01% | 2.23% | 4.08% | KOD, RIOT, PL |
| TREND | -15% | 5.74% | -0.11% | 2.02% | KOD, RIOT, PL |
| EARNINGS | none | 3.85% | 2.34% | 2.68% | LEU, MVST, IONQ |
| EARNINGS | -15% | 2.00% | 0.73% | 1.19% | MVST, WDC, CORZ |
| EARNINGS-B | none | 2.46% | 1.11% | 1.63% | LEU, MVST, IONQ |
| EARNINGS-B | -15% | 0.91% | -0.22% | 0.36% | MVST, WDC, CORZ |
| ANALYSTS | none | 2.82% | 1.64% | 2.27% | AAOI, RUN, AMD |
| ANALYSTS | -15% | 2.21% | 1.01% | 1.70% | AAOI, RUN, UPST |

## Portfolio view

Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown.

| Year | SPY | TREND | TREND stop | EARNINGS | EARNINGS stop | EARNINGS-B | EARNINGS-B stop | ANALYSTS | ANALYSTS stop |
|---|---|---|---|---|---|---|---|---|---|
| 2019 | 28.79% / -6.62% | 19.35% / -11.60% | 18.54% / -12.11% | 20.81% / -9.66% | 24.74% / -7.99% | 10.86% / -9.87% | 15.94% / -7.21% | 26.78% / -15.32% | 24.01% / -13.43% |
| 2020 | 16.16% / -34.10% | 55.67% / -43.18% | 42.35% / -44.45% | 12.53% / -41.10% | -32.58% / -53.76% | 9.73% / -44.70% | -38.97% / -55.70% | 11.21% / -46.07% | 8.03% / -30.34% |
| 2021 | 27.04% / -5.42% | 11.05% / -24.64% | 5.13% / -25.98% | 62.15% / -15.05% | 37.50% / -13.13% | 55.56% / -12.47% | 39.09% / -10.78% | 33.84% / -9.38% | 32.39% / -8.82% |
| 2022 | -19.48% / -25.36% | -20.87% / -27.96% | -26.23% / -28.91% | -35.06% / -40.82% | -31.91% / -42.00% | -32.77% / -37.74% | -38.25% / -43.83% | -30.03% / -32.62% | -37.62% / -39.28% |
| 2023 | 24.29% / -10.29% | 3.81% / -21.29% | 8.25% / -18.74% | 36.85% / -25.94% | 33.90% / -16.37% | 27.34% / -22.88% | 21.86% / -14.15% | 19.87% / -19.08% | 4.44% / -26.80% |
| 2024 | 23.30% / -8.41% | 19.55% / -12.22% | 9.93% / -15.71% | 51.41% / -13.15% | 35.79% / -13.99% | 32.73% / -13.88% | 22.31% / -13.32% | 19.36% / -12.76% | 14.45% / -11.40% |
| 2025 | 16.35% / -19.00% | 48.78% / -33.88% | 45.10% / -34.18% | 16.71% / -33.39% | 9.81% / -29.08% | 9.09% / -31.55% | 7.70% / -28.40% | 11.04% / -27.09% | 9.60% / -23.78% |
| 2026 | 8.55% / -11.62% | 18.48% / -31.49% | 18.37% / -31.21% | -4.11% / -32.19% | -3.71% / -26.60% | 2.79% / -25.59% | -3.00% / -21.28% | 12.32% / -20.52% | 10.00% / -16.72% |
| Per year (CAGR) / max DD | 14.59% / -34.10% | 17.31% / -46.99% | 13.13% / -52.13% | 16.23% / -41.10% | 5.33% / -53.76% | 11.67% / -44.70% | -0.69% / -55.70% | 11.34% / -46.07% | 6.02% / -49.02% |
| Average open positions | 1 | 29.4 | 25.3 | 16.3 | 12.2 | 24.2 | 18.6 | 26.0 | 21.9 |

## Against the random control

100 seeds. Same number of entries per month and same holding periods, random eligible stock and day. With the stop, the control holds for the period the strategy had planned before stopping and takes the same stop. "Beats" is the share of random runs the strategy is above.

| Strategy | Stop | Period | Measure | Strategy value | Random median | Random 5th-95th | Beats |
|---|---|---|---|---|---|---|---|
| TREND | none | All | Mean return | 9.01% | 3.87% | 1.18% to 7.19% | 99% |
| TREND | none | All | Mean excess | 3.29% | -1.77% | -4.41% to 1.54% | 99% |
| TREND | none | 2019-2023 | Mean return | 4.51% | 3.89% | 0.66% to 7.87% | 65% |
| TREND | none | 2019-2023 | Mean excess | -1.09% | -2.07% | -5.15% to 1.64% | 72% |
| TREND | none | 2024-2026 | Mean return | 17.18% | 3.99% | -1.39% to 11.10% | 100% |
| TREND | none | 2024-2026 | Mean excess | 11.26% | -1.08% | -6.47% to 5.95% | 100% |
| TREND | -15% | All | Mean return | 5.74% | 2.43% | 0.73% to 4.68% | 98% |
| TREND | -15% | All | Mean excess | 1.90% | -1.09% | -2.52% to 1.18% | 97% |
| TREND | -15% | 2019-2023 | Mean return | 3.17% | 2.61% | 1.01% to 5.82% | 63% |
| TREND | -15% | 2019-2023 | Mean excess | -0.82% | -1.25% | -2.76% to 1.73% | 61% |
| TREND | -15% | 2024-2026 | Mean return | 10.20% | 1.29% | -1.47% to 5.17% | 99% |
| TREND | -15% | 2024-2026 | Mean excess | 6.63% | -1.56% | -4.00% to 2.31% | 99% |
| EARNINGS | none | All | Mean return | 3.85% | 2.07% | 0.45% to 4.31% | 92% |
| EARNINGS | none | All | Mean excess | 0.80% | -1.22% | -2.76% to 0.98% | 93% |
| EARNINGS | none | 2019-2023 | Mean return | 2.10% | 1.83% | -0.08% to 5.05% | 58% |
| EARNINGS | none | 2019-2023 | Mean excess | -0.53% | -1.27% | -2.98% to 1.98% | 66% |
| EARNINGS | none | 2024-2026 | Mean return | 6.17% | 2.23% | 0.08% to 4.68% | 99% |
| EARNINGS | none | 2024-2026 | Mean excess | 2.55% | -1.37% | -3.48% to 1.02% | 99% |
| EARNINGS | -15% | All | Mean return | 2.00% | 1.31% | -0.19% to 2.70% | 81% |
| EARNINGS | -15% | All | Mean excess | -0.27% | -1.01% | -2.33% to 0.28% | 81% |
| EARNINGS | -15% | 2019-2023 | Mean return | 0.88% | 1.49% | -0.40% to 3.61% | 31% |
| EARNINGS | -15% | 2019-2023 | Mean excess | -1.13% | -0.76% | -2.41% to 1.22% | 39% |
| EARNINGS | -15% | 2024-2026 | Mean return | 3.45% | 0.84% | -1.13% to 3.01% | 97% |
| EARNINGS | -15% | 2024-2026 | Mean excess | 0.85% | -1.51% | -3.36% to 0.43% | 96% |
| EARNINGS-B | none | All | Mean return | 2.46% | 1.99% | 0.50% to 3.37% | 70% |
| EARNINGS-B | none | All | Mean excess | -0.58% | -1.15% | -2.53% to 0.18% | 75% |
| EARNINGS-B | none | 2019-2023 | Mean return | 1.40% | 1.83% | -0.05% to 3.66% | 31% |
| EARNINGS-B | none | 2019-2023 | Mean excess | -1.32% | -1.19% | -2.90% to 0.55% | 46% |
| EARNINGS-B | none | 2024-2026 | Mean return | 3.83% | 1.99% | -0.05% to 4.38% | 86% |
| EARNINGS-B | none | 2024-2026 | Mean excess | 0.40% | -1.38% | -3.42% to 1.07% | 83% |
| EARNINGS-B | -15% | All | Mean return | 0.91% | 1.33% | 0.04% to 2.61% | 24% |
| EARNINGS-B | -15% | All | Mean excess | -1.34% | -0.93% | -2.08% to 0.29% | 23% |
| EARNINGS-B | -15% | 2019-2023 | Mean return | 0.46% | 1.64% | -0.13% to 3.22% | 16% |
| EARNINGS-B | -15% | 2019-2023 | Mean excess | -1.81% | -0.65% | -2.14% to 0.94% | 11% |
| EARNINGS-B | -15% | 2024-2026 | Mean return | 1.50% | 0.74% | -0.98% to 3.23% | 72% |
| EARNINGS-B | -15% | 2024-2026 | Mean excess | -0.71% | -1.35% | -2.99% to 1.02% | 72% |
| ANALYSTS | none | All | Mean return | 2.82% | 2.36% | 1.19% to 3.77% | 69% |
| ANALYSTS | none | All | Mean excess | -0.11% | -0.64% | -1.91% to 0.66% | 73% |
| ANALYSTS | none | 2019-2023 | Mean return | 2.24% | 2.70% | 1.14% to 4.62% | 33% |
| ANALYSTS | none | 2019-2023 | Mean excess | -0.68% | -0.44% | -1.98% to 1.43% | 42% |
| ANALYSTS | none | 2024-2026 | Mean return | 3.79% | 1.83% | -0.43% to 4.53% | 90% |
| ANALYSTS | none | 2024-2026 | Mean excess | 0.85% | -1.08% | -3.38% to 1.67% | 90% |
| ANALYSTS | -15% | All | Mean return | 2.21% | 2.00% | 0.78% to 3.32% | 60% |
| ANALYSTS | -15% | All | Mean excess | -0.28% | -0.42% | -1.52% to 0.84% | 58% |
| ANALYSTS | -15% | 2019-2023 | Mean return | 1.73% | 2.38% | 1.03% to 4.11% | 23% |
| ANALYSTS | -15% | 2019-2023 | Mean excess | -0.81% | -0.18% | -1.53% to 1.41% | 22% |
| ANALYSTS | -15% | 2024-2026 | Mean return | 3.01% | 1.33% | -0.67% to 2.83% | 96% |
| ANALYSTS | -15% | 2024-2026 | Mean excess | 0.59% | -0.87% | -2.69% to 0.66% | 93% |

Random entries that could not be placed (all runs): 0.

## Look-ahead test

All data after each cutoff was deleted and the strategies re-run; entries and exits up to the cutoff must be identical.

| Cutoff | Strategy | Stop | Entries compared | Exits compared | Identical |
|---|---|---|---|---|---|
| 2020-06-30 | TREND | none | 99 | 72 | yes |
| 2020-06-30 | TREND | -15% | 115 | 88 | yes |
| 2020-06-30 | EARNINGS | none | 79 | 72 | yes |
| 2020-06-30 | EARNINGS | -15% | 79 | 76 | yes |
| 2020-06-30 | EARNINGS-B | none | 133 | 122 | yes |
| 2020-06-30 | EARNINGS-B | -15% | 134 | 127 | yes |
| 2020-06-30 | ANALYSTS | none | 178 | 152 | yes |
| 2020-06-30 | ANALYSTS | -15% | 181 | 160 | yes |
| 2022-03-15 | TREND | none | 215 | 192 | yes |
| 2022-03-15 | TREND | -15% | 287 | 268 | yes |
| 2022-03-15 | EARNINGS | none | 171 | 157 | yes |
| 2022-03-15 | EARNINGS | -15% | 171 | 164 | yes |
| 2022-03-15 | EARNINGS-B | none | 272 | 246 | yes |
| 2022-03-15 | EARNINGS-B | -15% | 276 | 257 | yes |
| 2022-03-15 | ANALYSTS | none | 422 | 401 | yes |
| 2022-03-15 | ANALYSTS | -15% | 429 | 412 | yes |
| 2024-09-30 | TREND | none | 397 | 356 | yes |
| 2024-09-30 | TREND | -15% | 518 | 479 | yes |
| 2024-09-30 | EARNINGS | none | 362 | 346 | yes |
| 2024-09-30 | EARNINGS | -15% | 367 | 353 | yes |
| 2024-09-30 | EARNINGS-B | none | 539 | 516 | yes |
| 2024-09-30 | EARNINGS-B | -15% | 552 | 532 | yes |
| 2024-09-30 | ANALYSTS | none | 703 | 679 | yes |
| 2024-09-30 | ANALYSTS | -15% | 717 | 694 | yes |

## Exits caused by missing data

| Strategy | Stop | Closed at last price (delisted) | Still open at end of data |
|---|---|---|---|
| TREND | none | 28 | 18 |
| TREND | -15% | 24 | 16 |
| EARNINGS | none | 0 | 16 |
| EARNINGS | -15% | 0 | 8 |
| EARNINGS-B | none | 0 | 32 |
| EARNINGS-B | -15% | 0 | 20 |
| ANALYSTS | none | 1 | 15 |
| ANALYSTS | -15% | 1 | 9 |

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

SPNC, GI, TLMR, WSTC, WFM, SCLN, CLAC, XXIA, GMCR, CETC, AMCC, MKTO, MEMP, IL, FCFP, HOL, WIBC, PULB, APIC, SBSA, RSTI, ENOC, DTLK, SFG, METR, END, ONVI, COSI, FWAA

### Excluded as possible reused tickers

- RGF: no prices from 2025-02-11 to 2025-06-11
- GRYP: prices start 2018-02-26, before the current company's IPO date 2024-02-09, with a ticker change near that date
- AMR: prices start 2018-01-02, before the current company's IPO date 2021-02-08, with a ticker change near that date
- SZZL: no prices from 2024-02-27 to 2025-05-23
- KSPN: 0.0x price jump across a halt ending 2024-07-19
- CALY: ticker was renamed to CALI on 2024-10-10 but prices continue to 2026-12-24
- NMAD: ticker was renamed to LIXT on 2026-07-02 but prices continue to 2026-12-24
- OABIV: no prices from 2024-04-04 to 2024-05-09
- DECA: no prices from 2025-05-12 to 2025-06-12
- HIL: no prices from 2018-08-13 to 2018-10-18
- LIAN: no prices from 2024-04-30 to 2024-09-16
- TYDEV: 0.2x price jump across a halt ending 2022-07-29
- RENX: no prices from 2018-09-10 to 2025-11-25
- CTAA: no prices from 2021-02-12 to 2026-04-16
- GEEX: no prices from 2023-04-21 to 2024-03-15
- META: ticker was renamed to METV on 2022-01-31 but prices continue to 2026-12-24
- CASK: ticker was renamed to IPST on 2025-09-22 but prices continue to 2026-12-24
- KMPH: no prices from 2020-05-20 to 2021-01-08
- CECO: ticker was renamed to PRDO on 2020-01-02 but prices continue to 2026-11-16
- EIGR: no prices from 2024-05-07 to 2025-01-16
- CEIX: ticker was renamed to CNR on 2025-01-15 but prices continue to 2025-03-14
- ITG: no prices from 2019-02-28 to 2026-07-01
- NIR: no prices from 2024-01-16 to 2025-01-16
- IIVI: ticker was renamed to COHR on 2022-09-08 but prices continue to 2023-06-30
- KIND: prices start 2021-03-24, before the current company's IPO date 2021-11-08, with a ticker change near that date
- NXU: no prices from 2022-02-11 to 2022-09-27
- IQMD: no prices from 2023-05-10 to 2024-03-15
- RBC: ticker was renamed to RRX on 2021-10-05 but prices continue to 2026-12-24
- CITE: no prices from 2025-02-11 to 2025-06-11
- FUV: no prices from 2024-06-07 to 2024-09-16
- IAC: ticker was renamed to MTCH on 2020-07-01 but prices continue to 2026-06-04
- CYXT: prices start 2020-11-02, before the current company's IPO date 2021-07-30, with a ticker change near that date
- AIXC: ticker was renamed to FFR on 2026-09-30 but prices continue to 2026-11-03
- UAM: no prices from 2019-06-07 to 2019-12-09
- VLON: no prices from 2023-04-21 to 2024-03-15

### Ticker changes inside the price history (kept; check by hand)

Prices before the change may belong to a predecessor, while grades and earnings may not match it.

COGT to FLNT on 2018-04-16, DHCA to BNAI on 2024-03-15, GRIL to SDOT on 2023-07-27, NSCO to CTOS on 2021-04-05, CIC to CTOS on 2019-08-05, IAC to MTCH on 2020-07-01, MCAC to PLBY on 2021-02-11, MCACU to PLBY on 2020-09-02, PAIC to REVB on 2022-01-11, DFNS to IRNT on 2021-08-27, PBIB to LMST on 2018-06-19, SMLP to SMC on 2024-08-01, AESE to AGAE on 2022-12-01, RWOD to WENA on 2024-06-24, BBI to FRTX on 2022-09-08, FDXF.V to FDXF on 2026-06-01, INT to WKC on 2023-06-16, LGST to TVGN on 2024-02-15, TRAXV to TRAX on 2026-04-20, WAVS to CYCU on 2025-02-18, GSVC to SSSS on 2019-08-01, CARA to TVRD on 2025-04-16, DMYQ to PL on 2021-12-08, RYI to RYZ on 2026-02-24, INM to MTRI on 2026-11-09, ENFA to BZFD on 2021-12-06, OCN to ONIT on 2024-06-10, FG.V to FG on 2022-12-01, HSAQ to OBIO on 2023-01-27, AI to AAIC on 2020-10-26, CLAY to MOBX on 2023-12-22, LGVW to BFLY on 2021-02-16, LGVW.U to BFLY on 2020-07-15, PSAC to FFIE on 2021-07-22, PSACU to FFIE on 2020-09-04, DHHC to UHG on 2023-03-31, AHP to BHR on 2018-04-24, NLOP.V to NLOP on 2023-11-02, PX to RPC on 2026-02-11, MBC.V to MBC on 2022-12-15, CGEH to CEPL on 2026-07-08, STRC to PDYN on 2024-04-08, VHNA to RDZN on 2023-09-21, YOSH to VSTD on 2025-09-03, TRLI to RCRT on 2019-05-20, BKH to HZN on 2026-11-16, OXAC to JTAI on 2023-08-11, WTW to WW on 2019-04-22, AOBC to SWBI on 2020-06-01, AMBC to OSG on 2025-11-20, HEAR to TBCH on 2025-01-07, SLVM.V to SLVM on 2021-10-01, SRAC to MNTS on 2021-08-13, SRACU to MNTS on 2020-01-29, SGBX to OLOX on 2026-01-22, FLT to CPAY on 2024-03-25, DNJR to BTBT on 2020-08-07, MIII to IEA on 2018-05-02, XSPA to XWEL on 2022-10-25, BTX to ERNA on 2022-10-17, JCOM to ZD on 2021-10-08, FVAC to MP on 2020-11-18, FVAC.U to MP on 2020-06-24, CDXC to NAGE on 2025-03-19, NCR to VYX on 2023-10-17, AXL to DCH on 2026-02-05, MDCA to STGW on 2021-08-03, OSMT to RVLP on 2022-01-19, SOLV.V to SOLV on 2024-04-01, DTEFU to DTP on 2019-11-07, SSC to IDEX on 2018-11-16, SDEV to BYRN on 2020-03-04, FGNA to OPFI on 2021-07-21, CEGVV to CEG on 2022-02-02, CEGV to CEG on 2022-02-02, DWDP to DD on 2019-06-03, CCIV to LCID on 2021-07-26, CCIV.U to LCID on 2020-09-22, TDAC to LTRY on 2021-11-01, ERA to VTOL on 2020-06-12, THCB to MVST on 2021-07-26, THCBU to MVST on 2019-03-29, AIKI to DOMH on 2022-12-22, BDGE to DCOM on 2021-02-01, AHH to AHRT on 2026-03-02, BHVN.V to BHVN on 2022-10-04, CMLT to EQRX on 2021-12-20, CFFA to GCMG on 2020-11-18, CFFAU to GCMG on 2019-02-21, SCVL to SHOE on 2026-06-12, KOYN to FDGX on 2026-11-19, NYCB to FLG on 2024-10-28, RONI to NPWR on 2023-06-09, WTRH to ASAP on 2022-11-22, SPHA to PGAC on 2025-08-08, AIFE to PGAC on 2025-08-08, VGII to GROV on 2022-06-17, INDU to BBCP on 2018-12-07, POAI to AGPU on 2025-12-12, PFMT to PHLT on 2024-12-18, CRTX to QNCX on 2022-08-01, YMTX to KA on 2022-12-19, IACB to CTV on 2021-12-01, ASGN to EFOR on 2026-04-24, MSPR to LIFW on 2023-01-03, NLOK to GEN on 2022-11-08, MOSY to PRSO on 2021-12-20, TAXA to FRG on 2019-10-21, TAX to FRG on 2018-10-05, SYNL to ACNT on 2022-08-11, GPS to GAP on 2024-08-22, HRS to LHX on 2019-07-01, LSH to QNME on 2026-08-04, VSTS.V to VSTS on 2023-10-02, AMEH to ASTH on 2024-02-26, DMYI to IONQ on 2021-10-01, OBLN to RSLS on 2021-06-16, CSU to SNDA on 2021-11-15, VRAR to GGRP on 2026-02-19, ADIL to AZR on 2026-10-29, HAPP to PAVS on 2023-03-14, DFPH to TOI on 2021-11-15, EXPI to AGNT on 2026-05-08, DOMO to HUCK on 2026-09-24, ITEK to RCKT on 2018-01-05, RSLS to HIND on 2025-08-15, FI to XPRO on 2021-10-04, RELI to EZRA on 2026-01-26, BOMN to BOC on 2022-02-22, HVII to ONEN on 2026-09-24

### Overnight moves above 5x or below 0.2x (kept; check by hand)

GNLN 2025-04-24 0.09x, AVTE 2024-06-17 0.10x, IRNT 2023-08-07 0.20x, IRNT 2023-09-11 14.76x, IRNT 2023-10-16 0.17x, IRNT 2023-10-25 0.03x, HGEN 2023-10-19 0.03x, HGEN 2023-10-31 0.15x, HGEN 2023-11-01 0.15x, HGEN 2023-12-07 0.17x, HGEN 2024-01-19 0.10x, HGEN 2024-01-23 10.00x, TVRD 2025-10-13 0.15x, NXTD 2021-10-18 8.87x, VSTD 2026-08-18 0.18x, CFRX 2022-07-14 0.20x, SCKT 2026-08-10 6.76x, IDEX 2024-08-15 0.00x, IDEX 2024-08-16 0.03x, IDEX 2024-09-18 0.01x, IDEX 2024-09-19 0.02x, IDEX 2024-09-24 0.18x, IDEX 2024-10-01 0.19x, IDEX 2024-10-11 0.03x, IDEX 2024-10-14 0.01x, IDEX 2024-10-28 0.12x, IDEX 2024-11-06 0.18x, IDEX 2024-12-03 0.17x, IDEX 2025-01-03 0.10x, IDEX 2025-01-07 10.00x, IDEX 2025-01-13 0.08x, BENF 2026-09-23 5.42x, SCON 2020-09-10 8.57x, RPHM 2023-12-14 0.16x, RPHM 2024-10-04 0.10x, GLYC 2024-05-06 0.19x, ARGS 2018-01-19 17.95x, DCPH 2021-11-08 0.10x, DCPH 2021-11-10 9.67x, DCPH 2021-12-20 0.10x, DCPH 2022-01-07 10.18x, DCPH 2022-04-04 0.10x, DCPH 2022-05-09 9.82x, DCPH 2022-05-10 0.11x, CUDA 2018-02-12 0.16x, TDW-WTA 2023-07-10 0.15x, TDW-WTA 2023-07-11 0.16x, TDW-WTA 2023-07-12 0.15x, TDW-WTA 2023-07-13 0.19x


## Checks after the run

Added by hand; running run.js again removes this section. The tables above are unchanged by these checks.

**The ticker-change exclusion was too broad.** 14 symbols were excluded because of a ticker change. In 13 of them, including META, prices show no break around the change date, so they did not meet the "gap or jump" test. Only CECO showed one (a 0.42x overnight move). GRYP (a reverse merger) and similar cases can be continuous in price and still be a different business.

**Sensitivity: all 35 excluded symbols put back**, including the ones that really are reused tickers. SPY returned 14.59% a year.

| Strategy | Stop | Mean excess, main | Mean excess, put back | Portfolio CAGR, main | Portfolio CAGR, put back |
|---|---|---|---|---|---|
| TREND | none | 3.29% | 4.55% | 17.31% | 20.25% |
| TREND | -15% | 1.90% | 2.41% | 13.13% | 15.70% |
| EARNINGS | none | 0.80% | 0.76% | 16.23% | 16.02% |
| EARNINGS | -15% | -0.27% | -0.29% | 5.33% | 5.27% |
| EARNINGS-B | none | -0.58% | -0.47% | 11.67% | 11.97% |
| EARNINGS-B | -15% | -1.34% | -1.21% | -0.69% | 0.05% |
| ANALYSTS | none | -0.11% | 0.04% | 11.34% | 12.18% |
| ANALYSTS | -15% | -0.28% | -0.22% | 6.02% | 6.33% |

TREND with the stop moves above SPY on portfolio CAGR when the symbols are put back. No strategy becomes robust: the best-1% and 2019-2023 results for the main run remain the deciding ones.

**Random control covers trade returns only.** No random portfolio was built, so the portfolio CAGR has no random comparison.
