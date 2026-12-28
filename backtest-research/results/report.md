# MarketLens research backtest

Data 2018-01-02 to 2026-12-24; signals from 2019-01-01. Seed 20260101. Cost 0.2% per round trip.

EARNINGS is the rule as specified. **EARNINGS-B** is a second version, added after the dry run and before the full run: the 5% and 2x volume tests apply to the announcement date or the next day, whichever had more volume; the buy is still at the open after the next day.

## Verdict

- **TREND, stop none** is above SPY on full-period averages only: NOT a robust win. Mean excess per trade 5.21% (2019-2023 1.26%, 2024-2026 12.45%, without best 1% -1.77%); portfolio 20.85% a year, max drawdown -43.18%, vs SPY 14.59% and -34.10%.
- **TREND, stop -15%** is above SPY on full-period averages only: NOT a robust win. Mean excess per trade 3.00% (2019-2023 0.65%, 2024-2026 7.00%, without best 1% -2.71%); portfolio 16.75% a year, max drawdown -44.50%, vs SPY 14.59% and -34.10%.
- **EARNINGS, stop none** is above SPY on full-period averages only: NOT a robust win. Mean excess per trade 0.74% (2019-2023 -0.44%, 2024-2026 2.26%, without best 1% -0.69%); portfolio 15.99% a year, max drawdown -41.23%, vs SPY 14.59% and -34.10%.
- **EARNINGS, stop -15%** does NOT beat SPY. Mean excess per trade -0.31% (2019-2023 -1.03%, 2024-2026 0.60%, without best 1% -1.52%); portfolio 5.21% a year, max drawdown -53.89%, vs SPY 14.59% and -34.10%.
- **EARNINGS-B, stop none** does NOT beat SPY. Mean excess per trade -0.49% (2019-2023 -1.02%, 2024-2026 0.20%, without best 1% -1.77%); portfolio 11.88% a year, max drawdown -44.77%, vs SPY 14.59% and -34.10%.
- **EARNINGS-B, stop -15%** does NOT beat SPY. Mean excess per trade -1.22% (2019-2023 -1.50%, 2024-2026 -0.84%, without best 1% -2.31%); portfolio 0.03% a year, max drawdown -55.77%, vs SPY 14.59% and -34.10%.
- **ANALYSTS, stop none** does NOT beat SPY. Mean excess per trade -0.03% (2019-2023 -0.56%, 2024-2026 0.85%, without best 1% -1.15%); portfolio 11.98% a year, max drawdown -46.07%, vs SPY 14.59% and -34.10%.
- **ANALYSTS, stop -15%** does NOT beat SPY. Mean excess per trade -0.29% (2019-2023 -0.77%, 2024-2026 0.51%, without best 1% -1.49%); portfolio 6.10% a year, max drawdown -47.11%, vs SPY 14.59% and -34.10%.

Survivorship bias remains in this universe and likely flatters results against SPY.

## Universe

| Item | Count |
|---|---|
| Screener rows, NYSE + NASDAQ | 8925 |
| After cleaning (US or unknown country, common stock) | 6841 |
| Sampled | 800 |
| Active with data (recent prices) | 454 |
| Delisted with data | 294 |
| - of which in the symbol-change list (renamed, company may continue) | 81 |
| - delisted with grades since 2018 | 138 |
| - delisted with earnings since 2018 | 228 |
| No price data since 2018 | 29 |
| No as-traded prices (never eligible) | 0 |
| Excluded: possible reused ticker | 23 |
| Skipped at profile (ADR, fund, non-US); not part of the sample | 5 |
| No profile | 3 |
| No grades since 2018 | 221 |
| No reported earnings since 2018 | 86 |

## Headline results without mixed ticker histories

Removes the trades of the 130 symbols with a ticker change inside their price history (listed at the end) from the strategies and the random control. The list includes plain renames as well as cases like MTCH/IAC. The TREND ranking itself is not recomputed.

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess | Portfolio CAGR / max DD | Random median excess | Beats random (excess) |
|---|---|---|---|---|---|---|---|---|---|---|
| TREND | none | 448 | 37.72% | 11.83% | -7.42% | 5.69% | 6.14% | 20.66% / -42.40% | -0.50% | 100% |
| TREND | -15% | 576 | 29.51% | 7.80% | -15.20% | 4.10% | 3.70% | 15.90% / -44.36% | -0.38% | 99% |
| EARNINGS | none | 483 | 54.45% | 3.76% | 1.97% | 2.95% | 0.81% | 16.90% / -41.81% | -1.05% | 94% |
| EARNINGS | -15% | 489 | 44.99% | 2.02% | -3.22% | 2.26% | -0.24% | 6.90% / -46.44% | -0.67% | 69% |
| EARNINGS-B | none | 712 | 52.25% | 2.48% | 1.00% | 2.95% | -0.47% | 12.88% / -44.79% | -0.55% | 53% |
| EARNINGS-B | -15% | 726 | 44.21% | 1.07% | -3.23% | 2.28% | -1.20% | 1.45% / -47.52% | -0.68% | 26% |
| ANALYSTS | none | 896 | 53.13% | 2.73% | 0.91% | 2.90% | -0.17% | 9.90% / -46.79% | -0.16% | 49% |
| ANALYSTS | -15% | 915 | 47.87% | 2.21% | -0.45% | 2.48% | -0.27% | 5.55% / -52.00% | -0.12% | 41% |

SPY buy and hold: 14.59% a year, max drawdown -34.10%.

## Trades: All

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 549 | 37.34% | 10.98% | -7.45% | 5.77% | 5.21% |
| TREND | -15% | 726 | 28.79% | 6.88% | -15.20% | 3.88% | 3.00% |
| EARNINGS | none | 566 | 53.53% | 3.82% | 1.46% | 3.08% | 0.74% |
| EARNINGS | -15% | 575 | 44.17% | 1.95% | -3.36% | 2.26% | -0.31% |
| EARNINGS-B | none | 847 | 51.95% | 2.55% | 0.88% | 3.04% | -0.49% |
| EARNINGS-B | -15% | 864 | 43.75% | 1.02% | -3.40% | 2.24% | -1.22% |
| ANALYSTS | none | 995 | 53.37% | 2.87% | 0.94% | 2.90% | -0.03% |
| ANALYSTS | -15% | 1016 | 48.13% | 2.18% | -0.45% | 2.47% | -0.29% |

## Trades: 2019-2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 355 | 36.06% | 6.99% | -8.29% | 5.73% | 1.26% |
| TREND | -15% | 457 | 29.10% | 4.78% | -15.20% | 4.13% | 0.65% |
| EARNINGS | none | 319 | 54.86% | 2.25% | 1.97% | 2.69% | -0.44% |
| EARNINGS | -15% | 323 | 46.13% | 1.05% | -2.80% | 2.08% | -1.03% |
| EARNINGS-B | none | 479 | 53.65% | 1.72% | 1.37% | 2.74% | -1.02% |
| EARNINGS-B | -15% | 491 | 46.23% | 0.80% | -2.20% | 2.30% | -1.50% |
| ANALYSTS | none | 620 | 54.35% | 2.36% | 1.19% | 2.92% | -0.56% |
| ANALYSTS | -15% | 633 | 48.97% | 1.78% | -0.24% | 2.56% | -0.77% |

## Trades: 2024-2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 194 | 39.69% | 18.30% | -5.29% | 5.85% | 12.45% |
| TREND | -15% | 269 | 28.25% | 10.46% | -15.20% | 3.45% | 7.00% |
| EARNINGS | none | 247 | 51.82% | 5.85% | 0.82% | 3.58% | 2.26% |
| EARNINGS | -15% | 252 | 41.67% | 3.10% | -3.63% | 2.50% | 0.60% |
| EARNINGS-B | none | 368 | 49.73% | 3.62% | -0.15% | 3.42% | 0.20% |
| EARNINGS-B | -15% | 373 | 40.48% | 1.31% | -4.67% | 2.15% | -0.84% |
| ANALYSTS | none | 375 | 51.73% | 3.73% | 0.45% | 2.87% | 0.85% |
| ANALYSTS | -15% | 383 | 46.74% | 2.84% | -1.68% | 2.33% | 0.51% |

## Trades by entry year

### 2019

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 66 | 30.30% | -1.15% | -9.68% | 1.42% | -2.57% |
| TREND | -15% | 71 | 23.94% | -2.88% | -15.20% | 1.02% | -3.90% |
| EARNINGS | none | 62 | 62.90% | 3.31% | 3.11% | 4.98% | -1.67% |
| EARNINGS | -15% | 62 | 59.68% | 3.85% | 2.15% | 4.51% | -0.65% |
| EARNINGS-B | none | 107 | 59.81% | 2.05% | 3.00% | 4.57% | -2.51% |
| EARNINGS-B | -15% | 107 | 57.94% | 3.32% | 2.33% | 4.36% | -1.03% |
| ANALYSTS | none | 124 | 52.42% | -0.69% | 0.57% | 2.95% | -3.64% |
| ANALYSTS | -15% | 126 | 49.21% | -0.13% | -0.21% | 3.18% | -3.31% |

### 2020

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 67 | 53.73% | 43.16% | 5.75% | 15.05% | 28.11% |
| TREND | -15% | 91 | 42.86% | 33.80% | -7.63% | 13.07% | 20.74% |
| EARNINGS | none | 51 | 58.82% | 5.03% | 4.94% | 3.86% | 1.17% |
| EARNINGS | -15% | 51 | 45.10% | -0.27% | -9.18% | 1.93% | -2.20% |
| EARNINGS-B | none | 73 | 61.64% | 6.14% | 5.71% | 3.84% | 2.30% |
| EARNINGS-B | -15% | 75 | 49.33% | 2.02% | -0.70% | 2.71% | -0.69% |
| ANALYSTS | none | 150 | 65.33% | 8.98% | 8.23% | 4.36% | 4.62% |
| ANALYSTS | -15% | 152 | 60.53% | 9.07% | 7.22% | 3.95% | 5.12% |

### 2021

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 71 | 32.39% | -2.62% | -9.56% | 4.10% | -6.72% |
| TREND | -15% | 106 | 24.53% | -4.23% | -15.20% | 1.43% | -5.66% |
| EARNINGS | none | 48 | 43.75% | -1.05% | -2.50% | 1.23% | -2.28% |
| EARNINGS | -15% | 48 | 37.50% | -0.96% | -5.71% | 0.91% | -1.87% |
| EARNINGS-B | none | 71 | 43.66% | -1.31% | -4.10% | 2.09% | -3.40% |
| EARNINGS-B | -15% | 72 | 38.89% | -1.42% | -5.71% | 1.42% | -2.85% |
| ANALYSTS | none | 134 | 56.72% | 3.21% | 1.57% | 4.00% | -0.79% |
| ANALYSTS | -15% | 136 | 52.21% | 2.34% | 0.90% | 3.33% | -0.99% |

### 2022

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 65 | 29.23% | -3.26% | -8.79% | -2.51% | -0.76% |
| TREND | -15% | 85 | 23.53% | -3.98% | -15.20% | -2.80% | -1.18% |
| EARNINGS | none | 73 | 42.47% | -3.48% | -4.40% | -2.91% | -0.57% |
| EARNINGS | -15% | 74 | 24.32% | -5.62% | -15.20% | -3.15% | -2.47% |
| EARNINGS-B | none | 103 | 39.81% | -3.37% | -4.64% | -3.19% | -0.18% |
| EARNINGS-B | -15% | 108 | 24.07% | -5.66% | -15.20% | -2.91% | -2.74% |
| ANALYSTS | none | 80 | 40.00% | -4.20% | -3.09% | -3.85% | -0.35% |
| ANALYSTS | -15% | 82 | 30.49% | -5.95% | -15.20% | -3.38% | -2.57% |

### 2023

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 86 | 34.88% | 0.72% | -9.48% | 9.34% | -8.62% |
| TREND | -15% | 104 | 29.81% | 0.95% | -14.52% | 6.86% | -5.91% |
| EARNINGS | none | 85 | 63.53% | 6.58% | 8.20% | 5.95% | 0.63% |
| EARNINGS | -15% | 88 | 60.23% | 6.54% | 7.46% | 5.49% | 1.05% |
| EARNINGS-B | none | 125 | 60.80% | 4.77% | 6.19% | 5.80% | -1.03% |
| EARNINGS-B | -15% | 129 | 57.36% | 4.65% | 5.20% | 5.23% | -0.58% |
| ANALYSTS | none | 132 | 50.00% | 0.80% | 0.21% | 4.25% | -3.45% |
| ANALYSTS | -15% | 137 | 43.80% | -0.48% | -2.01% | 3.21% | -3.69% |

### 2024

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 63 | 33.33% | 7.53% | -9.06% | 6.27% | 1.26% |
| TREND | -15% | 82 | 25.61% | 2.98% | -15.20% | 4.46% | -1.48% |
| EARNINGS | none | 77 | 53.25% | 8.03% | 1.45% | 3.61% | 4.42% |
| EARNINGS | -15% | 79 | 49.37% | 5.46% | -0.16% | 3.07% | 2.39% |
| EARNINGS-B | none | 112 | 48.21% | 4.80% | -0.26% | 3.78% | 1.02% |
| EARNINGS-B | -15% | 114 | 44.74% | 2.84% | -1.58% | 3.04% | -0.21% |
| ANALYSTS | none | 126 | 52.38% | 5.54% | 0.43% | 3.89% | 1.64% |
| ANALYSTS | -15% | 128 | 49.22% | 4.74% | -0.23% | 3.47% | 1.27% |

### 2025

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 74 | 48.65% | 46.08% | -0.11% | 8.20% | 37.88% |
| TREND | -15% | 107 | 32.71% | 27.09% | -15.20% | 4.47% | 22.62% |
| EARNINGS | none | 85 | 57.65% | 10.97% | 3.68% | 4.56% | 6.41% |
| EARNINGS | -15% | 87 | 42.53% | 6.20% | -3.16% | 3.20% | 3.00% |
| EARNINGS-B | none | 120 | 56.67% | 7.99% | 3.90% | 4.23% | 3.76% |
| EARNINGS-B | -15% | 122 | 45.08% | 4.91% | -2.97% | 2.70% | 2.21% |
| ANALYSTS | none | 129 | 52.71% | 3.86% | 0.65% | 2.79% | 1.07% |
| ANALYSTS | -15% | 134 | 46.27% | 2.81% | -1.90% | 2.24% | 0.57% |

### 2026

| Strategy | Stop | Trades | Winners | Mean | Median | SPY same dates | Mean excess |
|---|---|---|---|---|---|---|---|
| TREND | none | 57 | 35.09% | -5.85% | -7.57% | 2.36% | -8.21% |
| TREND | -15% | 80 | 25.00% | -4.12% | -15.20% | 1.06% | -5.19% |
| EARNINGS | none | 85 | 44.71% | -1.26% | -5.64% | 2.58% | -3.84% |
| EARNINGS | -15% | 86 | 33.72% | -2.21% | -15.20% | 1.25% | -3.46% |
| EARNINGS-B | none | 136 | 44.85% | -1.20% | -2.73% | 2.41% | -3.61% |
| EARNINGS-B | -15% | 137 | 32.85% | -3.17% | -15.20% | 0.91% | -4.08% |
| ANALYSTS | none | 120 | 50.00% | 1.68% | -0.05% | 1.89% | -0.21% |
| ANALYSTS | -15% | 121 | 44.63% | 0.88% | -2.92% | 1.23% | -0.35% |

## Without the best outcomes

| Strategy | Stop | Mean | Without best 1% of trades | Without 3 best symbols | Symbols removed |
|---|---|---|---|---|---|
| TREND | none | 10.98% | 3.84% | 6.17% | KOD, RIOT, PL |
| TREND | -15% | 6.88% | 0.90% | 3.23% | KOD, RIOT, PL |
| EARNINGS | none | 3.82% | 2.35% | 2.68% | LEU, MVST, IONQ |
| EARNINGS | -15% | 1.95% | 0.71% | 1.16% | MVST, WDC, CORZ |
| EARNINGS-B | none | 2.55% | 1.24% | 1.74% | LEU, MVST, IONQ |
| EARNINGS-B | -15% | 1.02% | -0.09% | 0.49% | MVST, WDC, CORZ |
| ANALYSTS | none | 2.87% | 1.71% | 2.34% | AAOI, RUN, AMD |
| ANALYSTS | -15% | 2.18% | 0.93% | 1.68% | AAOI, RUN, UPST |

## Portfolio view

Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown.

| Year | SPY | TREND | TREND stop | EARNINGS | EARNINGS stop | EARNINGS-B | EARNINGS-B stop | ANALYSTS | ANALYSTS stop |
|---|---|---|---|---|---|---|---|---|---|
| 2019 | 28.79% / -6.62% | 19.34% / -11.74% | 18.46% / -12.25% | 21.26% / -9.66% | 25.43% / -7.99% | 11.13% / -9.87% | 16.42% / -6.75% | 25.56% / -15.32% | 22.43% / -13.43% |
| 2020 | 16.16% / -34.10% | 56.10% / -43.18% | 42.78% / -44.50% | 12.98% / -41.23% | -32.30% / -53.89% | 10.13% / -44.77% | -38.73% / -55.77% | 12.06% / -46.07% | 8.91% / -30.34% |
| 2021 | 27.04% / -5.42% | 12.94% / -24.67% | 7.98% / -25.35% | 63.61% / -15.15% | 39.59% / -13.13% | 54.67% / -12.47% | 38.68% / -10.78% | 33.73% / -9.38% | 32.28% / -8.82% |
| 2022 | -19.48% / -25.36% | -6.44% / -21.13% | -9.83% / -23.65% | -35.06% / -40.82% | -31.91% / -42.00% | -30.72% / -35.84% | -34.76% / -40.65% | -28.65% / -31.13% | -38.30% / -39.94% |
| 2023 | 24.29% / -10.29% | 4.63% / -20.83% | 8.78% / -18.29% | 36.95% / -25.94% | 34.17% / -16.37% | 29.22% / -21.45% | 24.32% / -12.64% | 22.85% / -17.90% | 9.16% / -23.22% |
| 2024 | 23.30% / -8.41% | 22.55% / -11.98% | 9.32% / -15.54% | 48.20% / -13.15% | 33.07% / -13.99% | 29.76% / -13.88% | 20.30% / -13.32% | 18.85% / -12.76% | 14.00% / -11.40% |
| 2025 | 16.35% / -19.00% | 52.60% / -33.73% | 49.32% / -33.25% | 15.10% / -32.74% | 9.27% / -28.58% | 8.41% / -31.23% | 7.90% / -27.94% | 11.40% / -26.63% | 9.25% / -23.55% |
| 2026 | 8.55% / -11.62% | 17.61% / -32.21% | 17.58% / -31.69% | -4.01% / -31.85% | -4.78% / -26.60% | 2.71% / -25.42% | -3.76% / -21.28% | 12.88% / -20.02% | 8.40% / -17.20% |
| Per year (CAGR) / max DD | 14.59% / -34.10% | 20.85% / -43.18% | 16.75% / -44.50% | 15.99% / -41.23% | 5.21% / -53.89% | 11.88% / -44.77% | 0.03% / -55.77% | 11.98% / -46.07% | 6.10% / -47.11% |
| Average open positions | 1 | 30.5 | 26.4 | 16.7 | 12.5 | 24.9 | 19.1 | 26.5 | 22.3 |

## Against the random control

100 seeds. Same number of entries per month and same holding periods, random eligible stock and day. With the stop, the control holds for the period the strategy had planned before stopping and takes the same stop. "Beats" is the share of random runs the strategy is above.

| Strategy | Stop | Period | Measure | Strategy value | Random median | Random 5th-95th | Beats |
|---|---|---|---|---|---|---|---|
| TREND | none | All | Mean return | 10.98% | 4.27% | 1.68% to 7.32% | 100% |
| TREND | none | All | Mean excess | 5.21% | -1.54% | -3.97% to 1.39% | 100% |
| TREND | none | 2019-2023 | Mean return | 6.99% | 4.31% | 1.12% to 8.57% | 86% |
| TREND | none | 2019-2023 | Mean excess | 1.26% | -1.82% | -4.82% to 2.50% | 89% |
| TREND | none | 2024-2026 | Mean return | 18.30% | 3.44% | 0.15% to 9.59% | 100% |
| TREND | none | 2024-2026 | Mean excess | 12.45% | -1.69% | -4.90% to 4.79% | 100% |
| TREND | -15% | All | Mean return | 6.88% | 2.78% | 0.97% to 5.06% | 100% |
| TREND | -15% | All | Mean excess | 3.00% | -0.88% | -2.21% to 1.34% | 100% |
| TREND | -15% | 2019-2023 | Mean return | 4.78% | 3.46% | 1.14% to 5.42% | 88% |
| TREND | -15% | 2019-2023 | Mean excess | 0.65% | -0.49% | -2.42% to 1.37% | 87% |
| TREND | -15% | 2024-2026 | Mean return | 10.46% | 1.71% | -1.56% to 6.12% | 100% |
| TREND | -15% | 2024-2026 | Mean excess | 7.00% | -1.12% | -4.14% to 3.02% | 100% |
| EARNINGS | none | All | Mean return | 3.82% | 1.92% | 0.23% to 3.36% | 97% |
| EARNINGS | none | All | Mean excess | 0.74% | -1.30% | -2.98% to 0.05% | 98% |
| EARNINGS | none | 2019-2023 | Mean return | 2.25% | 1.71% | -0.40% to 3.92% | 65% |
| EARNINGS | none | 2019-2023 | Mean excess | -0.44% | -1.40% | -3.55% to 0.91% | 72% |
| EARNINGS | none | 2024-2026 | Mean return | 5.85% | 1.83% | -0.27% to 4.84% | 98% |
| EARNINGS | none | 2024-2026 | Mean excess | 2.26% | -1.65% | -3.76% to 1.66% | 98% |
| EARNINGS | -15% | All | Mean return | 1.95% | 1.42% | -0.15% to 2.95% | 77% |
| EARNINGS | -15% | All | Mean excess | -0.31% | -0.96% | -2.32% to 0.60% | 79% |
| EARNINGS | -15% | 2019-2023 | Mean return | 1.05% | 1.44% | -0.15% to 3.28% | 35% |
| EARNINGS | -15% | 2019-2023 | Mean excess | -1.03% | -0.84% | -2.31% to 1.01% | 40% |
| EARNINGS | -15% | 2024-2026 | Mean return | 3.10% | 1.29% | -1.41% to 3.36% | 93% |
| EARNINGS | -15% | 2024-2026 | Mean excess | 0.60% | -1.12% | -3.67% to 0.86% | 91% |
| EARNINGS-B | none | All | Mean return | 2.55% | 1.96% | 0.69% to 3.49% | 79% |
| EARNINGS-B | none | All | Mean excess | -0.49% | -1.19% | -2.51% to 0.38% | 84% |
| EARNINGS-B | none | 2019-2023 | Mean return | 1.72% | 1.81% | 0.30% to 4.10% | 46% |
| EARNINGS-B | none | 2019-2023 | Mean excess | -1.02% | -1.25% | -2.70% to 0.94% | 57% |
| EARNINGS-B | none | 2024-2026 | Mean return | 3.62% | 2.01% | 0.24% to 3.99% | 89% |
| EARNINGS-B | none | 2024-2026 | Mean excess | 0.20% | -1.38% | -3.10% to 0.68% | 87% |
| EARNINGS-B | -15% | All | Mean return | 1.02% | 1.36% | 0.18% to 2.66% | 34% |
| EARNINGS-B | -15% | All | Mean excess | -1.22% | -0.93% | -2.02% to 0.37% | 34% |
| EARNINGS-B | -15% | 2019-2023 | Mean return | 0.80% | 1.79% | -0.09% to 3.70% | 22% |
| EARNINGS-B | -15% | 2019-2023 | Mean excess | -1.50% | -0.56% | -2.25% to 1.46% | 22% |
| EARNINGS-B | -15% | 2024-2026 | Mean return | 1.31% | 1.01% | -0.79% to 2.55% | 64% |
| EARNINGS-B | -15% | 2024-2026 | Mean excess | -0.84% | -1.08% | -3.06% to 0.61% | 65% |
| ANALYSTS | none | All | Mean return | 2.87% | 2.41% | 0.86% to 3.56% | 76% |
| ANALYSTS | none | All | Mean excess | -0.03% | -0.63% | -2.04% to 0.47% | 82% |
| ANALYSTS | none | 2019-2023 | Mean return | 2.36% | 2.57% | 1.17% to 4.10% | 35% |
| ANALYSTS | none | 2019-2023 | Mean excess | -0.56% | -0.51% | -1.90% to 1.01% | 47% |
| ANALYSTS | none | 2024-2026 | Mean return | 3.73% | 1.87% | -0.49% to 3.96% | 92% |
| ANALYSTS | none | 2024-2026 | Mean excess | 0.85% | -1.04% | -3.36% to 1.15% | 91% |
| ANALYSTS | -15% | All | Mean return | 2.18% | 1.98% | 1.05% to 3.33% | 60% |
| ANALYSTS | -15% | All | Mean excess | -0.29% | -0.42% | -1.30% to 0.86% | 54% |
| ANALYSTS | -15% | 2019-2023 | Mean return | 1.78% | 2.59% | 1.27% to 3.96% | 19% |
| ANALYSTS | -15% | 2019-2023 | Mean excess | -0.77% | 0.02% | -1.25% to 1.38% | 21% |
| ANALYSTS | -15% | 2024-2026 | Mean return | 2.84% | 1.03% | -0.52% to 3.56% | 90% |
| ANALYSTS | -15% | 2024-2026 | Mean excess | 0.51% | -1.05% | -2.58% to 1.46% | 88% |

Random entries that could not be placed (all runs): 0.

## Look-ahead test

All data after each cutoff was deleted and the strategies re-run; entries and exits up to the cutoff must be identical.

| Cutoff | Strategy | Stop | Entries compared | Exits compared | Identical |
|---|---|---|---|---|---|
| 2020-06-30 | TREND | none | 100 | 73 | yes |
| 2020-06-30 | TREND | -15% | 116 | 89 | yes |
| 2020-06-30 | EARNINGS | none | 81 | 74 | yes |
| 2020-06-30 | EARNINGS | -15% | 81 | 78 | yes |
| 2020-06-30 | EARNINGS-B | none | 135 | 124 | yes |
| 2020-06-30 | EARNINGS-B | -15% | 136 | 129 | yes |
| 2020-06-30 | ANALYSTS | none | 180 | 153 | yes |
| 2020-06-30 | ANALYSTS | -15% | 183 | 161 | yes |
| 2022-03-15 | TREND | none | 221 | 196 | yes |
| 2022-03-15 | TREND | -15% | 291 | 270 | yes |
| 2022-03-15 | EARNINGS | none | 175 | 161 | yes |
| 2022-03-15 | EARNINGS | -15% | 175 | 168 | yes |
| 2022-03-15 | EARNINGS-B | none | 278 | 251 | yes |
| 2022-03-15 | EARNINGS-B | -15% | 282 | 262 | yes |
| 2022-03-15 | ANALYSTS | none | 427 | 405 | yes |
| 2022-03-15 | ANALYSTS | -15% | 434 | 417 | yes |
| 2024-09-30 | TREND | none | 401 | 359 | yes |
| 2024-09-30 | TREND | -15% | 518 | 478 | yes |
| 2024-09-30 | EARNINGS | none | 369 | 353 | yes |
| 2024-09-30 | EARNINGS | -15% | 374 | 360 | yes |
| 2024-09-30 | EARNINGS-B | none | 554 | 531 | yes |
| 2024-09-30 | EARNINGS-B | -15% | 567 | 547 | yes |
| 2024-09-30 | ANALYSTS | none | 715 | 691 | yes |
| 2024-09-30 | ANALYSTS | -15% | 729 | 706 | yes |

## Exits caused by missing data

| Strategy | Stop | Closed at last price (delisted) | Still open at end of data |
|---|---|---|---|
| TREND | none | 28 | 19 |
| TREND | -15% | 24 | 17 |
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

### Ticker changes inside the price history (kept; check by hand)

Prices before the change may belong to a predecessor, while grades and earnings may not match it.

COGT to FLNT on 2018-04-16, DHCA to BNAI on 2024-03-15, GRIL to SDOT on 2023-07-27, NSCO to CTOS on 2021-04-05, CIC to CTOS on 2019-08-05, IAC to MTCH on 2020-07-01, MCAC to PLBY on 2021-02-11, MCACU to PLBY on 2020-09-02, PAIC to REVB on 2022-01-11, DFNS to IRNT on 2021-08-27, PBIB to LMST on 2018-06-19, SMLP to SMC on 2024-08-01, AESE to AGAE on 2022-12-01, CTRA to AMR on 2021-02-04, CNTE to AMR on 2018-11-09, RWOD to WENA on 2024-06-24, MODG to CALY on 2026-01-16, CALY to CALI on 2024-10-10 (prices stay under CALY), LIXT to NMAD on 2026-07-06, NMAD to LIXT on 2026-07-02 (prices stay under NMAD), BBI to FRTX on 2022-09-08, FDXF.V to FDXF on 2026-06-01, INT to WKC on 2023-06-16, LGST to TVGN on 2024-02-15, TRAXV to TRAX on 2026-04-20, WAVS to CYCU on 2025-02-18, GSVC to SSSS on 2019-08-01, CARA to TVRD on 2025-04-16, DMYQ to PL on 2021-12-08, RYI to RYZ on 2026-02-24, INM to MTRI on 2026-11-09, ENFA to BZFD on 2021-12-06, OCN to ONIT on 2024-06-10, FG.V to FG on 2022-12-01, HSAQ to OBIO on 2023-01-27, AI to AAIC on 2020-10-26, CLAY to MOBX on 2023-12-22, LGVW to BFLY on 2021-02-16, LGVW.U to BFLY on 2020-07-15, PSAC to FFIE on 2021-07-22, PSACU to FFIE on 2020-09-04, DHHC to UHG on 2023-03-31, AHP to BHR on 2018-04-24, NLOP.V to NLOP on 2023-11-02, PX to RPC on 2026-02-11, MBC.V to MBC on 2022-12-15, CGEH to CEPL on 2026-07-08, STRC to PDYN on 2024-04-08, VHNA to RDZN on 2023-09-21, YOSH to VSTD on 2025-09-03, TRLI to RCRT on 2019-05-20, BKH to HZN on 2026-11-16, MTPD to META on 2026-10-30, FB to META on 2022-06-09, META to METV on 2022-01-31 (prices stay under META), OXAC to JTAI on 2023-08-11, WTW to WW on 2019-04-22, AOBC to SWBI on 2020-06-01, AMBC to OSG on 2025-11-20, HEAR to TBCH on 2025-01-07, SLVM.V to SLVM on 2021-10-01, SRAC to MNTS on 2021-08-13, SRACU to MNTS on 2020-01-29, SGBX to OLOX on 2026-01-22, FLT to CPAY on 2024-03-25, DNJR to BTBT on 2020-08-07, MGPI to CASK on 2026-11-02, CASK to IPST on 2025-09-22 (prices stay under CASK), MIII to IEA on 2018-05-02, XSPA to XWEL on 2022-10-25, BTX to ERNA on 2022-10-17, JCOM to ZD on 2021-10-08, FVAC to MP on 2020-11-18, FVAC.U to MP on 2020-06-24, CDXC to NAGE on 2025-03-19, NCR to VYX on 2023-10-17, AXL to DCH on 2026-02-05, MDCA to STGW on 2021-08-03, OSMT to RVLP on 2022-01-19, SOLV.V to SOLV on 2024-04-01, DTEFU to DTP on 2019-11-07, SSC to IDEX on 2018-11-16, SDEV to BYRN on 2020-03-04, FGNA to OPFI on 2021-07-21, CEGVV to CEG on 2022-02-02, CEGV to CEG on 2022-02-02, DWDP to DD on 2019-06-03, CCIV to LCID on 2021-07-26, CCIV.U to LCID on 2020-09-22, TDAC to LTRY on 2021-11-01, ERA to VTOL on 2020-06-12, THCB to MVST on 2021-07-26, THCBU to MVST on 2019-03-29, AIKI to DOMH on 2022-12-22, CEIX to CNR on 2025-01-15 (prices stay under CEIX), BDGE to DCOM on 2021-02-01, AHH to AHRT on 2026-03-02, BHVN.V to BHVN on 2022-10-04, CMLT to EQRX on 2021-12-20, CFFA to GCMG on 2020-11-18, CFFAU to GCMG on 2019-02-21, SCVL to SHOE on 2026-06-12, KOYN to FDGX on 2026-11-19, NYCB to FLG on 2024-10-28, RONI to NPWR on 2023-06-09, WTRH to ASAP on 2022-11-22, SPHA to PGAC on 2025-08-08, AIFE to PGAC on 2025-08-08, IIVIP to IIVI on 2023-02-23, IIVI to COHR on 2022-09-08 (prices stay under IIVI), VGII to GROV on 2022-06-17, INDU to BBCP on 2018-12-07, POAI to AGPU on 2025-12-12, PFMT to PHLT on 2024-12-18, CRTX to QNCX on 2022-08-01, KVSB to KIND on 2021-11-08, YMTX to KA on 2022-12-19, IACB to CTV on 2021-12-01, ASGN to EFOR on 2026-04-24, MSPR to LIFW on 2023-01-03, NLOK to GEN on 2022-11-08, ROLL to RBC on 2022-09-26, RBC to RRX on 2021-10-05 (prices stay under RBC), MOSY to PRSO on 2021-12-20, TAXA to FRG on 2019-10-21, TAX to FRG on 2018-10-05, SYNL to ACNT on 2022-08-11, IAC to MTCH on 2020-07-01 (prices stay under IAC), GPS to GAP on 2024-08-22, HRS to LHX on 2019-07-01, LSH to QNME on 2026-08-04, SVAC to CYXT on 2021-07-30, VSTS.V to VSTS on 2023-10-02, AMEH to ASTH on 2024-02-26, QLGN to AIXC on 2025-11-19, AIXC to FFR on 2026-09-30 (prices stay under AIXC), DMYI to IONQ on 2021-10-01, OBLN to RSLS on 2021-06-16, CSU to SNDA on 2021-11-15, VRAR to GGRP on 2026-02-19, ADIL to AZR on 2026-10-29, HAPP to PAVS on 2023-03-14, DFPH to TOI on 2021-11-15, EXPI to AGNT on 2026-05-08, DOMO to HUCK on 2026-09-24, ITEK to RCKT on 2018-01-05, RSLS to HIND on 2025-08-15, FI to XPRO on 2021-10-04, RELI to EZRA on 2026-01-26, BOMN to BOC on 2022-02-22, HVII to ONEN on 2026-09-24

### Overnight moves above 5x or below 0.2x (kept; check by hand)

GNLN 2025-04-24 0.09x, AVTE 2024-06-17 0.10x, IRNT 2023-08-07 0.20x, IRNT 2023-09-11 14.76x, IRNT 2023-10-16 0.17x, IRNT 2023-10-25 0.03x, HGEN 2023-10-19 0.03x, HGEN 2023-10-31 0.15x, HGEN 2023-11-01 0.15x, HGEN 2023-12-07 0.17x, HGEN 2024-01-19 0.10x, HGEN 2024-01-23 10.00x, TVRD 2025-10-13 0.15x, NXTD 2021-10-18 8.87x, VSTD 2026-08-18 0.18x, CFRX 2022-07-14 0.20x, SCKT 2026-08-10 6.76x, IDEX 2024-08-15 0.00x, IDEX 2024-08-16 0.03x, IDEX 2024-09-18 0.01x, IDEX 2024-09-19 0.02x, IDEX 2024-09-24 0.18x, IDEX 2024-10-01 0.19x, IDEX 2024-10-11 0.03x, IDEX 2024-10-14 0.01x, IDEX 2024-10-28 0.12x, IDEX 2024-11-06 0.18x, IDEX 2024-12-03 0.17x, IDEX 2025-01-03 0.10x, IDEX 2025-01-07 10.00x, IDEX 2025-01-13 0.08x, BENF 2026-09-23 5.42x, SCON 2020-09-10 8.57x, RPHM 2023-12-14 0.16x, RPHM 2024-10-04 0.10x, GLYC 2024-05-06 0.19x, ARGS 2018-01-19 17.95x, DCPH 2021-11-08 0.10x, DCPH 2021-11-10 9.67x, DCPH 2021-12-20 0.10x, DCPH 2022-01-07 10.18x, DCPH 2022-04-04 0.10x, DCPH 2022-05-09 9.82x, DCPH 2022-05-10 0.11x, CUDA 2018-02-12 0.16x, TDW-WTA 2023-07-10 0.15x, TDW-WTA 2023-07-11 0.16x, TDW-WTA 2023-07-12 0.15x, TDW-WTA 2023-07-13 0.19x
