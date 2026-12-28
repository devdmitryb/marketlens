// The eleven round-2 variants. Fixed before any result was seen; no network access.
// Same convention as round 1: a signal at bar s uses data up to that close, entry is the open of s+1.
const C = require('./config');
const E = require('./engine');
const { daysBetween, firstAfter, usableFrom } = require('./util');

const momentum = (s, i) => s.c[i - 21] / s.c[i - 252] - 1;

// Momentum divided by the standard deviation of daily returns over the same window.
function smooth(s, i) {
  let sum = 0, squares = 0;
  const n = 231;
  for (let k = i - 251; k <= i - 21; k++) {
    const r = s.c[k] / s.c[k - 1] - 1;
    sum += r; squares += r * r;
  }
  const sd = Math.sqrt((squares - sum * sum / n) / (n - 1));
  return sd > 0 ? momentum(s, i) / sd : null;
}

// Cross-section of eligible stocks on one date, best first.
function crossSection(stocks, date, universe, score) {
  const rows = [];
  for (const s of stocks) {
    const i = s.idx.get(date);
    if (i === undefined || i < 252 || !s.eligible[i] || !universe(s, i)) continue;
    const value = score(s, i);
    if (value !== null) rows.push({ symbol: s.symbol, value, above: s.c[i] > s.sma200[i] });
  }
  return rows.sort((a, b) => b.value - a.value);
}

const topTenth = rows => new Set(rows.slice(0, Math.ceil(rows.length * 0.1)).map(r => r.symbol));

// Last session on or before which the SPY market filter is checked monthly.
function marketOffDates(spy) {
  return E.monthlyChecks(spy).filter(d => { const i = spy.idx.get(d); return spy.sma200[i] !== null && spy.c[i] < spy.sma200[i]; });
}

// Forced exit at the first "market off" check that falls inside a position.
function marketClip(offDates) {
  return (stock, entry, planned) => {
    for (const d of offDates) {
      const j = stock.idx.get(d);
      if (j === undefined || j < entry) continue;
      const exit = E.nextOpen(stock, j, `SPY below 200-day average on ${d}`);
      return exit.idx <= planned.idx ? exit : planned;
    }
    return planned;
  };
}

// Round-1 TREND with optional universe, score, entry condition and market filter.
function trend(spy, stocks, { universe = () => true, score = momentum, entry = () => true, marketFilter = false } = {}) {
  const checks = E.monthlyChecks(spy);
  const off = new Set(marketFilter ? marketOffDates(spy) : []);
  const months = checks.map(date => {
    const rows = crossSection(stocks, date, universe, score);
    return { date, top: topTenth(rows), holdCut: rows.length ? rows[Math.ceil(rows.length * 0.3) - 1].value : null };
  });
  return E.simulate(spy, stocks, stock => {
    const out = [];
    months.forEach((month, m) => {
      const i = stock.idx.get(month.date);
      if (off.has(month.date) || i === undefined || !month.top.has(stock.symbol)) return;
      if (stock.sma200[i] === null || !(stock.c[i] > stock.sma200[i]) || !entry(stock, i)) return;
      out.push({
        s: i,
        info: { rankDate: month.date, score: score(stock, i), momentum: momentum(stock, i), close: stock.c[i], sma200: stock.sma200[i] },
        plan: () => {
          for (let k = m + 1; k < months.length; k++) {
            const { date, holdCut } = months[k];
            const j = stock.idx.get(date);
            if (j === undefined) continue;
            if (off.has(date)) return E.nextOpen(stock, j, `SPY below 200-day average on ${date}`);
            if (stock.c[j] < stock.sma200[j]) return E.nextOpen(stock, j, `below 200-day average on ${date}`);
            const value = score(stock, j);
            if (holdCut !== null && (value === null || value < holdCut)) return E.nextOpen(stock, j, `left top 30% on ${date}`);
          }
          return E.lastBar(stock);
        },
      });
    });
    return out;
  }, false);
}

// The symbols TOP 20 holds after a check on `date`, best first.
const top20Hold = (stocks, date) =>
  crossSection(stocks, date, () => true, momentum).filter(r => r.above).slice(0, 20).map(r => r.symbol);

// The 20 best-ranked stocks above their 200-day average; positions that stay are not re-traded.
function top20(spy, stocks) {
  const months = E.monthlyChecks(spy).map(date => ({ date, hold: new Set(top20Hold(stocks, date)) }));
  return E.simulate(spy, stocks, stock => {
    const out = [];
    months.forEach((month, m) => {
      const i = stock.idx.get(month.date);
      if (i === undefined || !month.hold.has(stock.symbol)) return;
      out.push({
        s: i,
        info: { rankDate: month.date, momentum: momentum(stock, i) },
        plan: () => {
          for (let k = m + 1; k < months.length; k++) {
            if (months[k].hold.has(stock.symbol)) continue;
            const j = firstAfter(stock.dates, months[k].date) - 1;
            return E.nextOpen(stock, j, `not in top 20 on ${months[k].date}`);
          }
          return E.lastBar(stock);
        },
      });
    });
    return out;
  }, false);
}

// The last four quarters usable on the signal date, or null if they are incomplete or stale.
function lastFourQuarters(stock, i) {
  const date = stock.dates[i];
  const quarters = new Map();
  for (const r of stock.income) {
    if (r.netIncome != null && usableFrom(r, C.PLACEHOLDER_LAG_DAYS) <= date) quarters.set(r.date, r);
  }
  const ends = [...quarters.keys()].sort().slice(-4);
  if (ends.length < 4 || daysBetween(ends[0], ends[3]) > 300 || daysBetween(ends[3], date) > 200) return null;
  return ends.map(e => quarters.get(e));
}

// Positive net income over the last four quarters.
function profitable(stock, i) {
  const four = lastFourQuarters(stock, i);
  return !!four && four.reduce((t, r) => t + r.netIncome, 0) > 0;
}

// The latest earnings announced before the signal date beat both estimates.
function latestBeat(stock, i) {
  const date = stock.dates[i];
  let latest = null;
  for (const e of stock.earnings) {
    if (e.date < date && e.epsActual != null && (!latest || e.date > latest.date)) latest = e;
  }
  return !!latest && latest.epsEstimated != null && latest.revenueActual != null && latest.revenueEstimated != null &&
    latest.epsActual > latest.epsEstimated && latest.revenueActual > latest.revenueEstimated;
}

const PULLBACK_BARS = 21;

// The five-day change if bar i is a PULLBACK signal for a stock in `top`, otherwise null.
function pullbackFall(stock, i, top) {
  if (i < 252 || !top.has(stock.symbol) || !(stock.c[i] > stock.sma200[i])) return null;
  const fall = stock.c[i] / stock.c[i - 5] - 1;
  return fall <= -0.07 ? fall : null;
}

// Daily momentum ranking; buy a 7% five-day fall in a top-decile stock above its 200-day average.
function pullback(spy, stocks) {
  const top = new Map();
  for (const date of spy.dates) {
    if (date >= C.SIGNALS_FROM) top.set(date, topTenth(crossSection(stocks, date, () => true, momentum)));
  }
  return E.simulate(spy, stocks, stock => {
    const out = [];
    for (let i = 252; i < stock.dates.length; i++) {
      const set = top.get(stock.dates[i]);
      const fall = set ? pullbackFall(stock, i, set) : null;
      if (fall === null) continue;
      out.push({ s: i, info: { fall, close: stock.c[i], sma200: stock.sma200[i] }, plan: e => E.afterBars(stock, e, PULLBACK_BARS, `${PULLBACK_BARS} trading days`) });
    }
    return out;
  }, false);
}

function bigSurprise(spy, stocks) {
  return E.simulate(spy, stocks, stock => {
    const out = [];
    for (const e of stock.earnings) {
      if (!(e.epsEstimated > 0) || e.epsActual == null || e.revenueActual == null || e.revenueEstimated == null) continue;
      if (!(e.epsActual >= 1.2 * e.epsEstimated && e.revenueActual > e.revenueEstimated)) continue;
      const r = firstAfter(stock.dates, e.date);
      if (r < 1 || r >= stock.dates.length || daysBetween(e.date, stock.dates[r]) > 5) continue;
      if (!(stock.c[r] > stock.c[r - 1] && stock.adv30[r] > 20e6)) continue;
      out.push({
        s: r,
        info: { announced: e.date, epsActual: e.epsActual, epsEstimated: e.epsEstimated, move: stock.c[r] / stock.c[r - 1] - 1 },
        plan: entry => E.afterBars(stock, entry, 60, '60 trading days'),
      });
    }
    return out;
  }, false);
}

// Open-market purchases on original Form 4 filings.
const isPurchase = r => r.transactionType === 'P-Purchase' && r.formType === '4' && r.acquisitionOrDisposition === 'A' &&
  r.price > 0 && r.securitiesTransacted > 0;

// Distinct insiders among filings. Filers reporting an identical trade (same day, size and price) count once.
function distinctBuyers(rows) {
  const trades = new Map();
  for (const r of rows) {
    const key = `${r.transactionDate}|${r.securitiesTransacted}|${r.price}`;
    if (!trades.has(key)) trades.set(key, new Set());
    trades.get(key).add(r.reportingCik);
  }
  const groups = [];
  for (const filers of trades.values()) {
    const merged = new Set(filers);
    for (let k = groups.length - 1; k >= 0; k--) {
      if ([...groups[k]].some(x => merged.has(x))) { groups[k].forEach(x => merged.add(x)); groups.splice(k, 1); }
    }
    groups.push(merged);
  }
  return groups.length;
}

function insiders(spy, stocks) {
  return E.simulate(spy, stocks, stock => {
    const out = [], seen = new Set();
    const buys = stock.insiders.filter(isPurchase);
    for (const b of buys) {
      const s = E.gradeSession(stock, b.filingDate); // first session after the filing date
      if (s < 0 || seen.has(s)) continue;
      seen.add(s);
      const day = stock.dates[s];
      const recent = buys.filter(r => r.filingDate < day && daysBetween(r.filingDate, day) <= 30);
      const count = distinctBuyers(recent);
      if (count >= 2) out.push({ s, info: { filed: b.filingDate, insiders: count }, plan: e => E.afterBars(stock, e, 126, '126 trading days') });
    }
    return out;
  }, false);
}

// Hold SPY while its month-end close is above the 200-day average, otherwise cash at 0%.
function spyTiming(spy) {
  const trades = [];
  let open = null;
  const close = (exit, at, price) => {
    trades.push({
      stock: spy, symbol: 'SPY', delisted: false, signalIdx: open - 1, entry: open, exit, signalDate: spy.dates[open - 1],
      entryDate: spy.dates[open], exitDate: spy.dates[exit], entryPrice: spy.o[open], exitPrice: price,
      ret: price / spy.o[open] - 1 - C.COST, spyRet: price / spy.o[open] - 1, excess: -C.COST,
      days: exit - open + (at === 'open' ? 0 : 1), reason: at === 'open' ? 'below 200-day average at month end' : 'end of data', info: {},
    });
    open = null;
  };
  for (let i = 0; i + 1 < spy.dates.length; i++) {
    const monthEnd = spy.dates[i].slice(0, 7) !== spy.dates[i + 1].slice(0, 7);
    if (!monthEnd || spy.sma200[i] === null || spy.dates[i + 1] < C.SIGNALS_FROM) continue;
    const above = spy.c[i] > spy.sma200[i];
    if (above && open === null) open = i + 1;
    else if (!above && open !== null) close(i + 1, 'open', spy.o[i + 1]);
  }
  if (open !== null) close(spy.dates.length - 1, 'close', spy.c[spy.dates.length - 1]);
  return trades;
}

const biotech = s => /biotech/i.test(s.industry || '');

// floor / marketFilter are what the random control must share with the variant.
const VARIANTS = [
  { id: 1, name: 'TREND market filter', marketFilter: true, run: (spy, st) => trend(spy, st, { marketFilter: true }) },
  { id: 2, name: 'TREND large', floor: 50e6, run: (spy, st) => trend(spy, st, { universe: (s, i) => s.adv30[i] > 50e6 }) },
  { id: 3, name: 'TREND no biotech', run: (spy, st) => trend(spy, st, { universe: s => !biotech(s) }) },
  { id: 4, name: 'TREND smooth', run: (spy, st) => trend(spy, st, { score: smooth }) },
  { id: 5, name: 'TREND top 20', run: top20 },
  { id: 6, name: 'TREND profitable', run: (spy, st) => trend(spy, st, { entry: profitable }) },
  { id: 7, name: 'TREND plus earnings', run: (spy, st) => trend(spy, st, { entry: latestBeat }) },
  { id: 8, name: 'PULLBACK', run: pullback },
  { id: 9, name: 'BIG SURPRISE', floor: 20e6, run: bigSurprise },
  { id: 10, name: 'INSIDERS', run: insiders },
  { id: 11, name: 'SPY TIMING', noControl: true, run: spy => spyTiming(spy) },
];

module.exports = { VARIANTS, momentum, crossSection, topTenth, top20Hold, PULLBACK_BARS, pullbackFall, trend, marketOffDates, marketClip, lastFourQuarters };
