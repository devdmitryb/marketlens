// Look-ahead test: delete everything after a cutoff date and re-run. Signals, entries and
// exits that happened by the cutoff must come out identical.
const E = require('./engine');
const { buildStock } = require('./data');
const C = require('./config');
const { usableFrom } = require('./util');

// Rebuilds a stock from input rows cut at the date, so indicators cannot carry later data.
function truncate(s, cutoff) {
  const upTo = rows => rows.filter(r => r.date <= cutoff);
  const out = buildStock(s.symbol, upTo(s.input.adj), upTo(s.input.raw), s.input.today);
  Object.assign(out, { delisted: false, industry: s.industry, sector: s.sector });
  if (s.grades) out.grades = upTo(s.grades);
  if (s.earnings) out.earnings = upTo(s.earnings);
  if (s.income) out.income = s.income.filter(r => usableFrom(r, C.PLACEHOLDER_LAG_DAYS) <= cutoff);
  if (s.insiders) out.insiders = s.insiders.filter(r => r.filingDate <= cutoff);
  return out;
}

const roundOne = results => (spy, stocks) => {
  const ranks = E.trendRanks(spy, stocks);
  return results.map(r => E.runStrategy(spy, stocks, r.name, r.stop, ranks));
};

function lookAheadCheck(spy, stocks, results, cutoffs, rerun = roundOne(results)) {
  const lines = [];
  for (const cutoff of cutoffs) {
    const spyCut = truncate(spy, cutoff);
    const cut = stocks.map(s => truncate(s, cutoff));
    const reruns = rerun(spyCut, cut);
    for (const [k, r] of results.entries()) {
      const again = reruns[k];
      const entries = list => list.filter(t => t.entryDate <= cutoff).map(t => `${t.symbol} ${t.entryDate} ${t.entryPrice}`);
      const exits = list => list.filter(t => t.exitDate <= cutoff && !/delisted|end of data/.test(t.reason))
        .map(t => `${t.symbol} ${t.entryDate} ${t.exitDate} ${t.exitPrice}`);
      const full = [entries(r.trades), exits(r.trades)], part = [entries(again), exits(again)];
      const same = JSON.stringify(full) === JSON.stringify(part);
      lines.push({ cutoff, name: r.name, stop: r.stop, entries: full[0].length, exits: full[1].length, same });
    }
  }
  return lines;
}

module.exports = { lookAheadCheck };
