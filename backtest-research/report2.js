// Writes results/report-round2.md and results/trades-round2.csv.
const fs = require('fs');
const path = require('path');
const C = require('./config');
const E = require('./engine');
const S = require('./stats');
const { quantile, isPlaceholder } = require('./util');
const { lastFourQuarters } = require('./variants');

const pct = x => x === null || x === undefined || Number.isNaN(x) ? 'n/a' : (x * 100).toFixed(2) + '%';
const share = x => x === null || x === undefined ? 'n/a' : Math.round(x * 100) + '%';
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
const yes = x => x ? 'yes' : 'no';
const label = r => `${r.id}. ${r.name}`;

const PERIODS = [
  ['All', () => true],
  ['2019-2023', t => t.entryDate <= '2023-12-31'],
  ['2024-2026', t => t.entryDate >= '2024-01-01'],
];
const HEAD = ['Variant', 'Trades', 'Winners', 'Mean', 'Median', 'SPY same dates', 'Mean excess'];
const tradeRow = (r, list) => {
  const s = S.summarize(list);
  return [label(r), s.n, pct(s.win), pct(s.mean), pct(s.median), pct(s.spy), pct(s.excess)];
};

function summaryTable(study) {
  const spy = study.spyFigures;
  const rows = study.results.map(r => {
    const f = r.figures;
    return [label(r), r.trades.length, pct(f.early.cagr), pct(f.late.cagr), pct(f.maxDD), share(S.summarize(r.trades).win),
      r.controlled ? share(r.beatsExcess) : '-', r.controlled ? share(r.beatsReturn) : '-',
      yes(r.a), yes(r.b), r.controlled ? yes(r.c) : '-', r.pass ? '**PASS**' : 'FAIL'];
  });
  return table(['Variant', 'Trades', 'Per year 2019-2023', 'Per year 2024-2026', 'Worst drawdown', 'Winners',
    'Random beaten: excess per trade', 'Random beaten: return per year', 'a', 'b', 'c', 'Result'],
  [['SPY buy and hold', '-', pct(spy.early), pct(spy.late), pct(spy.maxDD), '-', '-', '-', '-', '-', '-', '-'], ...rows]);
}

function verdict(r, spy) {
  const f = r.figures;
  if (!r.trades.length) return 'has no trades and fails';
  const periods = [f.early.cagr > spy.early, f.late.cagr > spy.late];
  const beats = periods[0] && periods[1] ? 'beats SPY in both periods'
    : periods[0] ? 'does NOT beat SPY in 2024-2026' : periods[1] ? 'does NOT beat SPY in 2019-2023' : 'does NOT beat SPY in either period';
  const fails = [!r.b && `drawdown ${pct(f.maxDD)} is too deep`, r.controlled && !r.c && 'not better than 95% of random runs on both measures'].filter(Boolean);
  return beats + (fails.length ? `; ${fails.join('; ')}` : '');
}

// How many income rows had no real publication date, and how many variant-6 trades leaned on one.
function incomeFacts(study) {
  const withIncome = study.stocks.filter(s => s.income);
  const rows = withIncome.reduce((n, s) => n + s.income.length, 0);
  const bad = withIncome.reduce((n, s) => n + s.income.filter(isPlaceholder).length, 0);
  const symbols = withIncome.filter(s => s.income.some(isPlaceholder)).length;
  const six = study.results.find(r => r.id === 6);
  const leaned = six ? six.trades.filter(t => lastFourQuarters(t.stock, t.signalIdx).some(isPlaceholder)).length : 0;
  return { rows, bad, symbols, stocks: withIncome.length, leaned, trades: six ? six.trades.length : 0 };
}

// Overnight moves above 5x or below 0.2x, and the trades that were open across one.
function jumpFacts(study) {
  const days = study.universe.jumps.map(x => x.split(' '));
  const held = study.results.flatMap(r => r.trades.filter(t => days.some(([sym, d]) => sym === t.symbol && d > t.entryDate && d <= t.exitDate))
    .map(t => `${r.id}: ${t.symbol} ${t.entryDate} to ${t.exitDate}, return ${pct(t.ret)}`));
  return { days: days.length, symbols: new Set(days.map(x => x[0])).size, held };
}

// Variants whose mean excess per trade stays above zero without their best 1% of trades.
function robustToBest(results) {
  return results.filter(r => S.summarize([...r.trades].sort((x, y) => y.ret - x.ret).slice(Math.ceil(r.trades.length * 0.01))).excess > 0);
}

function universeTable(samples) {
  const items = [
    ['Screener rows, NYSE + NASDAQ', u => u.listed], ['After cleaning', u => u.cleaned], ['Sampled', u => u.sampled],
    ['Active with data', u => u.active], ['Delisted with data', u => u.delisted], ['No price data since 2018', u => u.noData.length],
    ['Excluded: possible reused ticker', u => u.reused.length], ['Kept with a ticker change inside the history', u => u.mixed.length],
    ['Skipped at profile (ADR, fund, non-US); not part of the sample', u => u.notCommon.length],
    ['No grades since 2018', u => u.noGrades], ['No reported earnings since 2018', u => u.noEarnings],
  ];
  return table(['Item', ...samples.map(s => s[0])], items.map(([name, get]) => [name, ...samples.map(s => get(s[1].universe))]));
}

function details(out, study, title) {
  const { spy, results, spyFigures } = study;
  out.push(`## ${title}: trades`, '');
  for (const [name, filter] of PERIODS) {
    out.push(`### ${name}`, '', table(HEAD, results.map(r => tradeRow(r, r.trades.filter(filter)))), '');
  }
  const years = [...new Set(results.flatMap(r => r.trades.map(t => t.entryDate.slice(0, 4))))].sort();
  for (const y of years) {
    out.push(`### ${y}`, '', table(HEAD, results.map(r => tradeRow(r, r.trades.filter(t => t.entryDate.startsWith(y))))), '');
  }

  out.push(`## ${title}: without the best outcomes`, '',
    table(['Variant', 'Mean', 'Without best 1% of trades', 'Mean excess without best 1%', 'Without 3 best symbols', 'Symbols removed'], results.map(r => {
      const b = S.withoutBestSymbols(r.trades);
      const trimmed = [...r.trades].sort((x, y) => y.ret - x.ret).slice(Math.ceil(r.trades.length * 0.01));
      return [label(r), pct(S.summarize(r.trades).mean), pct(S.withoutBestTrades(r.trades)), pct(S.summarize(trimmed).excess), pct(b.mean), b.symbols.join(', ')];
    })), '');

  const mixed = new Set(study.universe.mixed);
  out.push(`## ${title}: without mixed ticker histories`, '',
    `Removes the trades of the ${mixed.size} symbols with a ticker change inside their price history. Rankings are not recomputed, and pass/fail above keeps these symbols.`, '',
    table([...HEAD, 'Portfolio per year', 'Worst drawdown'], results.map(r => {
      const list = r.trades.filter(t => !mixed.has(t.symbol)), p = E.portfolio(spy, list);
      return [...tradeRow(r, list), pct(p.cagr), pct(p.maxDD)];
    })), '');

  out.push(`## ${title}: portfolio by year`, '', 'Equal weight across open positions, rebalanced daily; 0% on days with none. Each cell is return / maximum drawdown inside the year.', '');
  const cell = y => y ? `${pct(y.equity - 1)} / ${pct(y.maxDD)}` : 'n/a';
  const average = p => {
    const ys = Object.values(p.years);
    return (ys.reduce((a, y) => a + y.positions, 0) / ys.reduce((a, y) => a + y.days, 0)).toFixed(1);
  };
  const columns = [['SPY', spyFigures.port], ...results.map(r => [label(r), r.port])];
  // Years down the side would make a very wide table, so variants are the rows.
  const list = Object.keys(spyFigures.port.years);
  out.push(table(['Variant', ...list, 'Per year, full period', 'Average open positions'],
    columns.map(([name, p], k) => [name, ...list.map(y => cell(p.years[y])), pct(p.cagr), k ? average(p) : '1'])), '');

  const controlled = results.filter(r => r.controlled);
  if (controlled.length) {
    out.push(`## ${title}: against the random control`, '',
      `${C.RANDOM_SEEDS} runs per variant. Same number of entries per month and same planned holding periods, random eligible stock and day; variant 1 takes the same market exit, variants 2 and 9 the same dollar-volume floor. "Beaten" is the share of runs the variant is above.`, '');
    const rows = [];
    for (const r of controlled) {
      for (const [key, name] of [['all', 'All'], ['early', '2019-2023'], ['late', '2024-2026']]) {
        for (const [metric, what] of [['excess', 'Mean excess per trade'], ['cagr', 'Portfolio per year']]) {
          const mine = r.figures[key][metric], values = r.runs.map(run => run[key][metric]).filter(v => v !== null);
          rows.push([label(r), name, what, pct(mine), pct(quantile(values, 0.5)), `${pct(quantile(values, 0.05))} to ${pct(quantile(values, 0.95))}`,
            mine === null || !values.length ? 'n/a' : share(values.filter(v => mine > v).length / values.length)]);
        }
      }
    }
    out.push(table(['Variant', 'Period', 'Measure', 'Variant value', 'Random median', 'Random 5th-95th', 'Beaten'], rows), '');
    out.push('Random entries that could not be placed, out of all requested: ' +
      controlled.map(r => `${r.id}: ${share(r.trades.length ? r.dropped / (r.trades.length * C.RANDOM_SEEDS) : 0)}`).join(', ') + '.', '');
  }

  out.push(`## ${title}: exits caused by missing data`, '', table(['Variant', 'Closed at last price (delisted)', 'Still open at end of data'],
    results.map(r => [label(r), r.trades.filter(t => t.reason === 'delisted').length, r.trades.filter(t => t.reason === 'end of data').length])), '');

  out.push(`## ${title}: look-ahead test`, '', 'All data after each cutoff was deleted and the variants re-run; entries and exits up to the cutoff must be identical.', '',
    table(['Cutoff', 'Variant', 'Entries compared', 'Exits compared', 'Identical'],
      study.check.map(c => [c.cutoff, c.name, c.entries, c.exits, c.same ? 'yes' : '**NO**'])), '');

  const u = study.universe, names = a => a.length ? a.join(', ') : 'none';
  out.push(`## ${title}: symbol lists`, '', '### No price data', '', names(u.noData), '', '### Excluded as possible reused tickers', '',
    u.reused.length ? u.reused.map(x => `- ${x.symbol}: ${x.reason}`).join('\n') : 'none', '',
    '### Ticker changes inside the price history (kept)', '', names(u.renamedInto), '',
    '### Overnight moves above 5x or below 0.2x (kept)', '', names(u.jumps), '');
}

function writeReport(dir, { first, holdout, baseline, variants }) {
  fs.mkdirSync(dir, { recursive: true });
  const { spy, results } = first;
  const passed = results.filter(r => r.pass);
  const confirmed = holdout ? holdout.results.filter(r => r.pass) : [];
  const out = ['# MarketLens research backtest, round 2', ''];
  out.push(`Data ${spy.dates[0]} to ${spy.dates[spy.dates.length - 1]}; signals from ${C.SIGNALS_FROM}. ` +
    `Sample seed ${C.SEED}, holdout seed ${C.HOLDOUT_SEED}. Cost ${C.COST * 100}% per round trip. No stops.`, '');

  out.push('## Result', '',
    `**${variants.length} variants were tried. ${passed.length} passed on the first sample` +
    (holdout ? `, ${confirmed.length} of those ${passed.length} passed again on the holdout.**` : '; no holdout was drawn.**'), '');
  if (confirmed.length) out.push(`Confirmed: ${confirmed.map(label).join(', ')}.`, '');
  else out.push('**No variant is confirmed.**', '');
  out.push('Pass needs all of: **a)** portfolio return per year above SPY in 2019-2023 and in 2024-2026; **b)** worst drawdown over 2019-2026 no more than 10 points worse than SPY\'s; ' +
    '**c)** above at least 95% of its random runs on both mean excess per trade over SPY and portfolio return per year (full period). Variant 11 has a) and b) only.', '');
  out.push('### First sample', '', summaryTable(first), '');
  if (holdout) out.push('### Holdout (800 other symbols, only the variants that passed)', '', summaryTable(holdout), '');
  out.push('### In words (first sample)', '', ...results.map(r => `- **${label(r)}** ${verdict(r, first.spyFigures)}.`), '');
  if (holdout) out.push('### In words (holdout)', '', ...holdout.results.map(r => `- **${label(r)}** ${verdict(r, holdout.spyFigures)}: ${r.pass ? 'CONFIRMED' : 'not confirmed'}.`), '');

  out.push('## How to read this', '',
    `- ${variants.length} variants were tested against the same history. With that many tries, one can pass by luck; the 95% test is per variant and does not correct for this.`,
    '- Most variants are changes to TREND, which was chosen for round 2 after seeing round 1 on these same symbols and years. The first sample is therefore not independent evidence for them.',
    holdout ? '- The holdout has different symbols but the same years and market. It tests dependence on particular stocks, not whether the rule will work in a different period.'
      : '- No holdout was run, so nothing here has been checked on other symbols.',
    '- Survivorship bias remains in this universe and likely flatters results against SPY.',
    ...[['first sample', first], ...(holdout ? [['holdout', holdout]] : [])].map(([name, study]) => {
      const good = robustToBest(study.results);
      return `- **Few trades carry the results (${name}).** Without its best 1% of trades, mean excess per trade stays above zero for ${good.length} of ${study.results.length} variants` +
        `${good.length ? `: ${good.map(label).join(', ')}` : ''}.`;
    }), '');

  const inc = incomeFacts(first);
  out.push('## Data problems', '',
    `- **Income statements without a real publication date (variant 6).** ${inc.bad} of ${inc.rows} quarterly rows (${share(inc.bad / inc.rows)}), across ${inc.symbols} of ${inc.stocks} symbols, ` +
    `give an accepted date on or before the last day of their own quarter. They are treated as public ${C.PLACEHOLDER_LAG_DAYS} days after quarter end. ` +
    `${inc.leaned} of the ${inc.trades} variant-6 entries used at least one such row among their four quarters.`,
    ...(holdout && holdout.results.some(r => r.id === 6) ? [(h => `- On the holdout: ${h.bad} of ${h.rows} rows, ${h.symbols} symbols, ${h.leaned} of ${h.trades} entries.`)(incomeFacts(holdout))] : []),
    '- **Insider purchases (variant 10).** FMP\'s purchase code also covers private purchases. Related filers often report the same trade; identical date, size and price count as one insider. Only original Form 4 filings are used.',
    ...[['first sample', first], ...(holdout ? [['holdout', holdout]] : [])].map(([name, study]) => {
      const j = jumpFacts(study);
      return `- **Suspect prices (${name}).** ${j.days} overnight moves above 5x or below 0.2x in ${j.symbols} symbols, some of them repeated up-and-down moves that look like bad data. ` +
        `They are kept. ${j.held.length ? `Trades open across one: ${j.held.join('; ')}.` : 'No variant trade was open across one.'} ` +
        'They can still enter the momentum ranking and the random control.';
    }),
    '- Reverse mergers cannot be told apart from renames in the data. Only those spotted by hand in the first sample are excluded (GRYP).', '');

  out.push('## Rules as applied', '',
    '- Signal at the close, entry at the next open. Eligibility on each date: 30-day average dollar volume over $5M and close over $1, from as-traded prices.',
    '- 1: no entries when SPY is below its 200-day average at the monthly check, and every position is sold then.',
    '- 2, 3: the ranking itself uses only the narrower universe. In 2, a holding that drops under $50M is not forced out.',
    '- 4: momentum divided by the standard deviation of the 231 daily returns in the same window.',
    '- 5: the 20 highest momentum among stocks above their 200-day average; holdings that stay are not re-traded.',
    '- 6, 7: filters on the normal TREND picks at entry; exits are TREND\'s. 6 needs four quarters spanning at most 300 days, the newest ending at most 200 days earlier.',
    '- 8: momentum ranked every day; five-day change of -7% or worse.',
    '- 10: two or more distinct insiders among filings of the previous 30 calendar days; entry after the first session that follows the filing date.',
    '- 11: checked on the last session of each month, traded at the next open, 0.2% per round trip, 0% while in cash.',
    `- Check on the shared code: with no options it reproduces round-1 TREND exactly (${baseline.trades} trades).`, '');

  out.push('## Universe', '', universeTable([['First sample', first], ...(holdout ? [['Holdout', holdout]] : [])]), '');
  details(out, first, 'First sample');
  if (holdout) details(out, holdout, 'Holdout');

  out.push('## Limitations', '',
    '- Delisted names come from screener rows marked not actively trading; the source is known to miss some failures and acquisitions.',
    '- A delisted position is closed at the last available close. Losses after a move to OTC trading are not captured.',
    '- Industry, sector and common-stock filters use FMP\'s current classification.',
    '- Grades, earnings, income statements and insider filings are as FMP holds them today; restatements cannot be detected.',
    '- Prices are split-adjusted, not dividend-adjusted, for stocks and SPY alike. Cash earns 0%.',
    '- The portfolio view rebalances to equal weight daily without extra cost, and a variant with few open positions is concentrated.',
    '- Trades overlap in time and are not independent; the mean per trade overstates how much evidence there is.',
    '');
  fs.writeFileSync(path.join(dir, 'report-round2.md'), out.join('\n'));

  const esc = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const csv = [['sample', 'variant', 'symbol', 'delisted', 'signal_date', 'entry_date', 'entry_price', 'exit_date', 'exit_price', 'exit_reason', 'days_held', 'return', 'spy_return', 'excess', 'trigger']];
  for (const [sample, study] of [['first', first], ['holdout', holdout]]) {
    if (!study) continue;
    for (const r of study.results) for (const t of r.trades) {
      csv.push([sample, label(r), t.symbol, t.delisted, t.signalDate, t.entryDate, t.entryPrice, t.exitDate, Number(t.exitPrice.toFixed(4)),
        t.reason, t.days, t.ret.toFixed(5), t.spyRet === null ? '' : t.spyRet.toFixed(5), t.excess === null ? '' : t.excess.toFixed(5), JSON.stringify(t.info)]);
    }
  }
  fs.writeFileSync(path.join(dir, 'trades-round2.csv'), csv.map(r => r.map(esc).join(',')).join('\n') + '\n');
}

module.exports = { writeReport };
