// Round 2b: variants 5, 8 and 10 on the holdout with criterion b) relaxed to a fixed -60%.
// Adds its own section to results/report-round2.md and leaves the original tables alone.
// Run after --round2, which rewrites that report.
const fs = require('fs');
const path = require('path');
const fmp = require('./fmp');
const C = require('./config');
const S = require('./stats');
const { study } = require('./round2');
const { VARIANTS } = require('./variants');

const IDS = [5, 8, 10];
const MAX_DRAWDOWN = -0.60;
const BEGIN = '<!-- round2b begin -->', END = '<!-- round2b end -->';

const pct = x => x === null || x === undefined || Number.isNaN(x) ? 'n/a' : (x * 100).toFixed(2) + '%';
const share = x => x === null || x === undefined ? 'n/a' : Math.round(x * 100) + '%';
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
const yes = x => x ? 'yes' : 'no';
const label = r => `${r.id}. ${r.name}`;
const underwater = u => `${(u.days / 30.44).toFixed(1)} months (${u.from} to ${u.to}${u.recovered ? '' : ', not regained'})`;
const trimmed = trades => [...trades].sort((a, b) => b.ret - a.ret).slice(Math.ceil(trades.length * 0.01));
const passes = r => r.a && r.figures.maxDD >= MAX_DRAWDOWN && r.c;

function sampleTable(sample) {
  const spy = sample.spyFigures;
  return table(['Variant', 'Trades', 'Per year 2019-2023', 'Per year 2024-2026', 'Worst drawdown', 'Longest peak-to-peak',
    'Random beaten: excess per trade', 'Random beaten: return per year', 'Excess per trade without best 1%', 'a', 'b (-60%)', 'c', 'Result'],
  [['SPY buy and hold', '-', pct(spy.early), pct(spy.late), pct(spy.maxDD), underwater(spy.port.under), '-', '-', '-', '-', '-', '-', '-'],
    ...sample.results.map(r => [label(r), r.trades.length, pct(r.figures.early.cagr), pct(r.figures.late.cagr), pct(r.figures.maxDD),
      underwater(r.port.under), share(r.beatsExcess), share(r.beatsReturn), pct(S.summarize(trimmed(r.trades)).excess),
      yes(r.a), yes(r.figures.maxDD >= MAX_DRAWDOWN), yes(r.c), passes(r) ? '**PASS**' : 'FAIL'])]);
}

// Trades open across an overnight move above 5x or below 0.2x.
function suspect(sample) {
  const days = sample.universe.jumps.map(x => x.split(' '));
  return sample.results.flatMap(r => r.trades.filter(t => days.some(([sym, d]) => sym === t.symbol && d > t.entryDate && d <= t.exitDate))
    .map(t => `${r.id}: ${t.symbol} ${t.entryDate} to ${t.exitDate}, return ${pct(t.ret)}`));
}

function section(first, holdout) {
  const confirmed = holdout.results.filter(passes);
  const checks = [...first.check, ...holdout.check];
  const out = [BEGIN, '## Round 2b: variants 5, 8 and 10 with a relaxed drawdown limit', '',
    '**Criterion b) was relaxed after the first-sample results were seen and before any holdout result existed for these variants.** ' +
    `For variants ${IDS.join(', ')} only, b) is now "worst drawdown not below ${MAX_DRAWDOWN * 100}%" instead of "no more than 10 points worse than SPY". a) and c) are unchanged.`, '',
    `**Confirmed on the holdout: ${confirmed.length ? confirmed.map(label).join(', ') : 'none'}.**`, '',
    'On the first sample b) no longer tells anything: the new limit was chosen knowing these drawdowns. The tables and verdicts above are under the original rules.', '',
    '### First sample', '', sampleTable(first), '', '### Holdout', '', sampleTable(holdout), '',
    '"Longest peak-to-peak" is the longest time the portfolio stayed below a previous high, in calendar time. The holdout has other symbols but the same years, so it does not test a different market.', ''];
  for (const [name, sample] of [['First sample', first], ['Holdout', holdout]]) {
    const held = suspect(sample);
    out.push(`- ${name}, trades open across a suspect price move (above 5x or below 0.2x overnight): ${held.length ? held.join('; ') : 'none'}.`);
  }
  out.push(`- Look-ahead test on both samples: ${checks.every(c => c.same) ? 'all identical' : '**MISMATCH**: ' + checks.filter(c => !c.same).map(c => `${c.name} ${c.cutoff}`).join(', ')}.`,
    '- Trades of this run are in trades-round2b.csv.', END, '');
  return out.join('\n');
}

function write(dir, first, holdout) {
  const file = path.join(dir, 'report-round2.md');
  let report = fs.readFileSync(file, 'utf8');
  const from = report.indexOf(BEGIN);
  if (from >= 0) report = report.slice(0, from) + report.slice(report.indexOf(END) + END.length + 2);
  const at = report.indexOf('## How to read this');
  if (at < 0) throw new Error('report-round2.md has no "How to read this" section; run --round2 first');
  fs.writeFileSync(file, report.slice(0, at) + section(first, holdout) + '\n' + report.slice(at));

  const esc = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const csv = [['sample', 'variant', 'symbol', 'delisted', 'signal_date', 'entry_date', 'entry_price', 'exit_date', 'exit_price', 'exit_reason', 'days_held', 'return', 'spy_return', 'excess', 'trigger']];
  for (const r of holdout.results) for (const t of r.trades) {
    csv.push(['holdout', label(r), t.symbol, t.delisted, t.signalDate, t.entryDate, t.entryPrice, t.exitDate, Number(t.exitPrice.toFixed(4)),
      t.reason, t.days, t.ret.toFixed(5), t.spyRet === null ? '' : t.spyRet.toFixed(5), t.excess === null ? '' : t.excess.toFixed(5), JSON.stringify(t.info)]);
  }
  fs.writeFileSync(path.join(dir, 'trades-round2b.csv'), csv.map(r => r.map(esc).join(',')).join('\n') + '\n');
}

async function run() {
  const variants = VARIANTS.filter(v => IDS.includes(v.id));
  const first = await study('Sample 1', variants, C.SEED, new Set());
  const holdout = await study('Holdout', variants, C.HOLDOUT_SEED, first.walked);
  if (holdout.stocks.some(s => first.walked.has(s.symbol))) throw new Error('STOP: holdout overlaps the first sample');
  const dir = path.join(__dirname, 'results');
  write(dir, first, holdout);
  console.log(section(first, holdout));
}

function main(args) {
  if (args.length) {
    console.error('Usage: node backtest-research/run.js --round2b');
    process.exit(1);
  }
  run().catch(e => {
    console.error(fmp.redact(e.stack || e.message));
    process.exit(1);
  });
}

module.exports = { main };
