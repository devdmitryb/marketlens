// Dry run only: a few trades per strategy with the data that triggered them.
const fs = require('fs');
const path = require('path');
const n = x => typeof x === 'number' ? x.toLocaleString('en-US', { maximumFractionDigits: 3 }) : x;
const pct = x => (x * 100).toFixed(2) + '%';

// Up to five trades: different symbols, spread over time, delisted ones included when there are any.
function pick(trades, count = 5) {
  const chosen = [], used = new Set();
  const add = t => { if (t && !used.has(t.symbol) && chosen.length < count) { used.add(t.symbol); chosen.push(t); } };
  const gone = trades.filter(t => t.delisted);
  add(gone.find(t => t.reason === 'delisted'));
  add(gone[0]);
  add(gone[gone.length - 1]);
  for (let k = 0; k < count; k++) add(trades[Math.floor((k + 0.5) * trades.length / count)]);
  trades.forEach(add);
  return chosen.sort((a, b) => a.entryDate < b.entryDate ? -1 : 1);
}

function describe(name, t) {
  const i = t.info, s = t.stock, lines = [];
  lines.push(`**${t.symbol}**${t.delisted ? ' (delisted)' : ''}: signal ${t.signalDate}, bought ${t.entryDate} open ${n(t.entryPrice)}, sold ${t.exitDate} ${t.exitAt} ${n(t.exitPrice)} (${t.reason}), return ${pct(t.ret)}, SPY ${pct(t.spyRet)}`);
  lines.push(`- Eligible at signal close: as-traded close ${n(t.rawClose)}, 30-day dollar volume $${n(t.adv30 / 1e6)}M`);
  if (name === 'TREND') {
    lines.push(`- Ranked ${i.rank} of ${i.ranked} on ${i.rankDate}: close ${n(i.fromClose)} on ${i.from} to ${n(i.toClose)} on ${i.to} = ${pct(i.momentum)}`);
    lines.push(`- Close ${n(i.close)} above 200-day average ${n(i.sma200)}`);
  } else if (name.startsWith('EARNINGS')) {
    lines.push(`- Announced ${i.announced}: EPS ${n(i.epsActual)} vs ${n(i.epsEstimated)} expected; revenue ${n(i.revenueActual)} vs ${n(i.revenueEstimated)}`);
    lines.push(`- Reaction day ${i.reactionDay}: ${n(i.prevClose)} to ${n(i.close)} = ${pct(i.move)}; volume ${n(i.volume)} vs 30-day average ${n(i.avgVolume30)} (${n(i.volume / i.avgVolume30)}x)`);
  } else {
    lines.push(`- ${i.firm} upgrade dated ${i.gradeDate}: ${i.previousGrade} to ${i.newGrade}; first counts ${i.signalDay}`);
    lines.push(`- Close ${n(i.close)} above 50-day average ${n(i.sma50)}; industry ${i.industry}`);
  }
  lines.push(`- Bars around entry (date: open / close): ${[t.entry - 2, t.entry - 1, t.entry].filter(k => k >= 0).map(k => `${s.dates[k]}: ${n(s.o[k])} / ${n(s.c[k])}`).join('; ')}`);
  return lines.join('\n');
}

function writeExamples(dir, results) {
  const out = ['# Dry run examples (no stop)', ''];
  for (const r of results.filter(x => !x.stop)) {
    out.push(`## ${r.name}: ${r.trades.length} trades in total`, '');
    for (const t of pick(r.trades)) out.push(describe(r.name, t), '');
  }
  fs.writeFileSync(path.join(dir, 'examples.md'), out.join('\n'));
}

module.exports = { writeExamples };
