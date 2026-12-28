const fs = require('fs');
const path = require('path');
const C = require('./config');
const E = require('./engine');
const S = require('./stats');
const { quantile } = require('./util');

const pct = x => x === null || x === undefined || Number.isNaN(x) ? 'n/a' : (x * 100).toFixed(2) + '%';
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
const HEAD = ['Strategy', 'Stop', 'Trades', 'Winners', 'Mean', 'Median', 'SPY same dates', 'Mean excess'];
const stopName = stop => stop ? '-15%' : 'none';
const row = (r, s) => [r.name, stopName(r.stop), s.n, pct(s.win), pct(s.mean), pct(s.median), pct(s.spy), pct(s.excess)];

const PERIODS = [
  ['All', () => true],
  ['2019-2023', t => t.entryDate <= '2023-12-31'],
  ['2024-2026', t => t.entryDate >= '2024-01-01'],
];

function writeReport(dir, { spy, universe: u, results, controls, check, dryRun }) {
  fs.mkdirSync(dir, { recursive: true });
  const out = [];
  const spyP = E.spyPortfolio(spy);
  const ports = results.map(r => E.portfolio(spy, r.trades));
  out.push('# MarketLens research backtest', '');
  if (dryRun) out.push('**DRY RUN on 20 hand-filtered symbols. These numbers check the mechanics only and say nothing about the strategies.**', '');
  out.push(`Data ${spy.dates[0]} to ${spy.dates[spy.dates.length - 1]}; signals from ${C.SIGNALS_FROM}. Seed ${C.SEED}. Cost ${C.COST * 100}% per round trip.`, '');

  out.push('EARNINGS is the rule as specified. **EARNINGS-B** is a second version, added after the dry run and before the full run: ' +
    'the 5% and 2x volume tests apply to the announcement date or the next day, whichever had more volume; the buy is still at the open after the next day.', '');
  out.push('## Verdict', '');
  results.forEach((r, k) => {
    const s = S.summarize(r.trades);
    const beatsTrade = s.excess > 0, beatsPort = ports[k].cagr > spyP.cagr;
    // Robustness: does the per-trade edge hold in both periods and without the best 1% of trades?
    const early = S.summarize(r.trades.filter(PERIODS[1][1])).excess;
    const late = S.summarize(r.trades.filter(PERIODS[2][1])).excess;
    const trimmed = S.summarize([...r.trades].sort((x, y) => y.ret - x.ret).slice(Math.ceil(r.trades.length * 0.01))).excess;
    const robust = early > 0 && late > 0 && trimmed > 0;
    const verdict = !r.trades.length ? 'has no trades'
      : beatsTrade && beatsPort ? (robust ? 'beats SPY, also in both periods and without its best 1% of trades'
        : 'is above SPY on full-period averages only: NOT a robust win')
      : !beatsTrade && !beatsPort ? 'does NOT beat SPY'
      : 'does NOT clearly beat SPY (the two measures disagree)';
    out.push(`- **${r.name}, stop ${stopName(r.stop)}** ${verdict}. Mean excess per trade ${pct(s.excess)} ` +
      `(2019-2023 ${pct(early)}, 2024-2026 ${pct(late)}, without best 1% ${pct(trimmed)}); ` +
      `portfolio ${pct(ports[k].cagr)} a year, max drawdown ${pct(ports[k].maxDD)}, vs SPY ${pct(spyP.cagr)} and ${pct(spyP.maxDD)}.`);
  });
  out.push('', 'Survivorship bias remains in this universe and likely flatters results against SPY.', '');

  out.push('## Universe', '', table(['Item', 'Count'], [
    ['Screener rows, NYSE + NASDAQ', u.listed], ['After cleaning (US or unknown country, common stock)', u.cleaned],
    ['Sampled', u.sampled], ['Active with data (recent prices)', u.active], ['Delisted with data', u.delisted],
    ['- of which in the symbol-change list (renamed, company may continue)', u.renamedDelisted],
    ['- delisted with grades since 2018', u.delistedWithGrades], ['- delisted with earnings since 2018', u.delistedWithEarnings],
    ['No price data since 2018', u.noData.length], ['No as-traded prices (never eligible)', u.noRaw.length], ['Excluded: possible reused ticker', u.reused.length],
    ['Skipped at profile (ADR, fund, non-US); not part of the sample', u.notCommon.length],
    ['No profile', u.noProfile], ['No grades since 2018', u.noGrades], ['No reported earnings since 2018', u.noEarnings],
  ]), '');

  // Headline results again without symbols whose history spans a ticker change.
  const mixed = new Set(u.mixed);
  const keep = t => !mixed.has(t.symbol);
  out.push('## Headline results without mixed ticker histories', '',
    `Removes the trades of the ${mixed.size} symbols with a ticker change inside their price history (listed at the end) from the strategies and the random control. ` +
    'The list includes plain renames as well as cases like MTCH/IAC. The TREND ranking itself is not recomputed.', '',
    table([...HEAD, 'Portfolio CAGR / max DD', 'Random median excess', 'Beats random (excess)'], results.map((r, k) => {
      const trades = r.trades.filter(keep), s = S.summarize(trades), p = E.portfolio(spy, trades);
      const values = controls[k].runs.map(run => S.summarize(run.filter(keep)).excess).filter(v => v !== null);
      const beats = s.excess === null || !values.length ? 'n/a' : Math.round(values.filter(v => s.excess > v).length / values.length * 100) + '%';
      return [...row(r, s), `${pct(p.cagr)} / ${pct(p.maxDD)}`, pct(quantile(values, 0.5)), beats];
    })), '', `SPY buy and hold: ${pct(spyP.cagr)} a year, max drawdown ${pct(spyP.maxDD)}.`, '');

  for (const [label, filter] of PERIODS) {
    out.push(`## Trades: ${label}`, '', table(HEAD, results.map(r => row(r, S.summarize(r.trades.filter(filter))))), '');
  }
  out.push('## Trades by entry year', '');
  const years = [...new Set(results.flatMap(r => r.trades.map(t => t.entryDate.slice(0, 4))))].sort();
  for (const y of years) {
    out.push(`### ${y}`, '', table(HEAD, results.map(r => row(r, S.summarize(r.trades.filter(t => t.entryDate.startsWith(y)))))), '');
  }

  out.push('## Without the best outcomes', '', table(['Strategy', 'Stop', 'Mean', 'Without best 1% of trades', 'Without 3 best symbols', 'Symbols removed'],
    results.map(r => {
      const b = S.withoutBestSymbols(r.trades);
      return [r.name, stopName(r.stop), pct(S.summarize(r.trades).mean), pct(S.withoutBestTrades(r.trades)), pct(b.mean), b.symbols.join(', ')];
    })), '');

  out.push('## Portfolio view', '', 'Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown.', '');
  const cell = y => y ? `${pct(y.equity - 1)} / ${pct(y.maxDD)}` : 'n/a';
  out.push(table(['Year', 'SPY', ...results.map(r => `${r.name}${r.stop ? ' stop' : ''}`)],
    [...Object.keys(spyP.years).map(y => [y, cell(spyP.years[y]), ...ports.map(p => cell(p.years[y]))]),
      ['Per year (CAGR) / max DD', `${pct(spyP.cagr)} / ${pct(spyP.maxDD)}`, ...ports.map(p => `${pct(p.cagr)} / ${pct(p.maxDD)}`)],
      ['Average open positions', '1', ...ports.map(p => {
        const ys = Object.values(p.years);
        return (ys.reduce((a, y) => a + y.positions, 0) / ys.reduce((a, y) => a + y.days, 0)).toFixed(1);
      })]]), '');

  out.push('## Against the random control', '',
    `${C.RANDOM_SEEDS} seeds. Same number of entries per month and same holding periods, random eligible stock and day. With the stop, the control holds for the period the strategy had planned before stopping and takes the same stop. "Beats" is the share of random runs the strategy is above.`, '');
  const crow = [];
  results.forEach((r, k) => {
    for (const [label, filter] of PERIODS) {
      const s = S.summarize(r.trades.filter(filter));
      for (const metric of ['mean', 'excess']) {
        const values = controls[k].runs.map(run => S.summarize(run.filter(filter))[metric]).filter(v => v !== null);
        const beats = s[metric] === null || !values.length ? null : values.filter(v => s[metric] > v).length / values.length;
        crow.push([r.name, stopName(r.stop), label, metric === 'mean' ? 'Mean return' : 'Mean excess', pct(s[metric]),
          pct(quantile(values, 0.5)), `${pct(quantile(values, 0.05))} to ${pct(quantile(values, 0.95))}`, beats === null ? 'n/a' : Math.round(beats * 100) + '%']);
      }
    }
  });
  out.push(table(['Strategy', 'Stop', 'Period', 'Measure', 'Strategy value', 'Random median', 'Random 5th-95th', 'Beats'], crow), '');
  out.push(`Random entries that could not be placed (all runs): ${controls.reduce((a, c) => a + c.dropped, 0)}.`, '');

  if (check) {
    out.push('## Look-ahead test', '', 'All data after each cutoff was deleted and the strategies re-run; entries and exits up to the cutoff must be identical.', '',
      table(['Cutoff', 'Strategy', 'Stop', 'Entries compared', 'Exits compared', 'Identical'],
        check.map(c => [c.cutoff, c.name, stopName(c.stop), c.entries, c.exits, c.same ? 'yes' : '**NO**'])), '');
  }

  out.push('## Exits caused by missing data', '', table(['Strategy', 'Stop', 'Closed at last price (delisted)', 'Still open at end of data'],
    results.map(r => [r.name, stopName(r.stop), r.trades.filter(t => t.reason === 'delisted').length, r.trades.filter(t => t.reason === 'end of data').length])), '');

  out.push('## Limitations and data gaps', '',
    '- **Survivorship bias remains and likely flatters results against SPY.** Delisted names come from screener rows marked not actively trading, because our FMP plan only returns the 100 latest delisted companies. The source is known to miss some failures and acquisitions.',
    '- The random control draws from the same universe, so strategy-versus-random is less affected than strategy-versus-SPY.',
    '- A delisted position is closed at the last available close. Real losses after a move to OTC trading are not captured.',
    '- Sector, industry and the common-stock filters use FMP\'s current classification, not the one on the signal date.',
    '- Grades and earnings are as FMP holds them today; later corrections or revised estimates cannot be detected.',
    '- The earnings reaction day is always the first session after the announcement date, as specified. For pre-market reporters the move on the announcement date itself is missed.',
    '- Prices are split-adjusted, not dividend-adjusted, for both stocks and SPY, so dividends are left out of every return.',
    '- SPY comparison uses the same open or close as the trade (the close for intraday stops) with no cost. The stop fills at exactly -15% unless the day opens below it.',
    '- TREND needs 252 earlier sessions, so its first entries are in February 2019.',
    '- Trades overlap in time and are not independent; the mean per trade overstates how much evidence there is.',
    '- Reused-ticker exclusion looks at each symbol\'s whole history. It is data cleaning, not a trading rule, but it can drop a real company that had a long halt.',
    '');
  const list = a => a.length ? a.join(', ') : 'none';
  out.push('### Symbols with no price data', '', list(u.noData), '');
  out.push('### Excluded as possible reused tickers', '', u.reused.length ? u.reused.map(x => `- ${x.symbol}: ${x.reason}`).join('\n') : 'none', '');
  out.push('### Ticker changes inside the price history (kept; check by hand)', '',
    'Prices before the change may belong to a predecessor, while grades and earnings may not match it.', '', list(u.renamedInto), '');
  out.push('### Overnight moves above 5x or below 0.2x (kept; check by hand)', '', list(u.jumps), '');
  fs.writeFileSync(path.join(dir, 'report.md'), out.join('\n'));

  const esc = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const csv = [['strategy', 'stop', 'symbol', 'delisted', 'signal_date', 'entry_date', 'entry_price', 'exit_date', 'exit_price', 'exit_reason', 'days_held', 'return', 'spy_return', 'excess', 'trigger']];
  for (const r of results) for (const t of r.trades) {
    csv.push([r.name, stopName(r.stop), t.symbol, t.delisted, t.signalDate, t.entryDate, t.entryPrice, t.exitDate,
      Number(t.exitPrice.toFixed(4)), t.reason, t.days, t.ret.toFixed(5), t.spyRet === null ? '' : t.spyRet.toFixed(5),
      t.excess === null ? '' : t.excess.toFixed(5), JSON.stringify(t.info)]);
  }
  fs.writeFileSync(path.join(dir, 'trades.csv'), csv.map(r => r.map(esc).join(',')).join('\n') + '\n');
}

module.exports = { writeReport };
