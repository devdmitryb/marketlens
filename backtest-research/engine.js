// Signals, exits, random control and portfolio. No network access.
// Convention: a signal at index s uses only data up to the close of bar s; entry is the open of s+1.
const C = require('./config');
const { rng, daysBetween, firstAfter } = require('./util');

const STRATEGIES = ['TREND', 'EARNINGS', 'EARNINGS-B', 'ANALYSTS'];

function monthlyChecks(spy) {
  return spy.dates.filter((d, i) => i && d.slice(0, 7) !== spy.dates[i - 1].slice(0, 7) && d >= C.SIGNALS_FROM);
}

// Momentum ranking of the stocks eligible on one date; null if none is.
function rankStocks(stocks, date) {
  const rows = [];
  for (const s of stocks) {
    const i = s.idx.get(date);
    if (i === undefined || i < 252 || !s.eligible[i]) continue;
    rows.push({ symbol: s.symbol, ret: s.c[i - 21] / s.c[i - 252] - 1 });
  }
  if (!rows.length) return null;
  rows.sort((a, b) => b.ret - a.ret);
  return {
    n: rows.length,
    top: new Map(rows.slice(0, Math.ceil(rows.length * 0.1)).map((r, k) => [r.symbol, k + 1])),
    holdCut: rows[Math.ceil(rows.length * 0.3) - 1].ret,
  };
}

// Momentum ranking on each monthly check date.
function trendRanks(spy, stocks) {
  const ranks = new Map();
  for (const date of monthlyChecks(spy)) {
    const r = rankStocks(stocks, date);
    if (r) ranks.set(date, r);
  }
  return ranks;
}

// TREND entry condition for a stock in the top tenth.
const trendEntry = (stock, i) => stock.sma200[i] !== null && stock.c[i] > stock.sma200[i];

// Why TREND sells a holding at the check on bar j, or null to keep it.
function trendExit(stock, j, date, cut) {
  const mom = stock.c[j - 21] / stock.c[j - 252] - 1;
  if (stock.c[j] < stock.sma200[j]) return `below 200-day average on ${date}`;
  if (mom < cut) return `momentum ${(mom * 100).toFixed(1)}% under top-30% cut ${(cut * 100).toFixed(1)}% on ${date}`;
  return null;
}

const lastBar = s => ({ idx: s.dates.length - 1, at: 'close', reason: s.delisted ? 'delisted' : 'end of data' });
const nextOpen = (s, i, reason) => i + 1 < s.dates.length ? { idx: i + 1, at: 'open', reason } : lastBar(s);
const afterBars = (s, e, bars, reason) => e + bars - 1 < s.dates.length ? { idx: e + bars - 1, at: 'close', reason } : lastBar(s);

// Each signal: { s: signal index, plan: () => rule exit ignoring the stop, info: what triggered it }
function trendSignals(stock, ranks) {
  const out = [];
  const checks = [...ranks.keys()];
  checks.forEach((date, m) => {
    const r = ranks.get(date), i = stock.idx.get(date);
    const rank = r.top.get(stock.symbol);
    if (i === undefined || !rank || !trendEntry(stock, i)) return;
    out.push({
      s: i,
      info: {
        rankDate: date, rank, ranked: r.n,
        from: stock.dates[i - 252], fromClose: stock.c[i - 252], to: stock.dates[i - 21], toClose: stock.c[i - 21],
        momentum: stock.c[i - 21] / stock.c[i - 252] - 1, close: stock.c[i], sma200: stock.sma200[i],
      },
      plan: () => {
        for (let k = m + 1; k < checks.length; k++) {
          const j = stock.idx.get(checks[k]);
          if (j === undefined) continue;
          const reason = trendExit(stock, j, checks[k], ranks.get(checks[k]).holdCut);
          if (reason) return nextOpen(stock, j, reason);
        }
        return lastBar(stock);
      },
    });
  });
  return out;
}

// higherVolumeDay = false: the tested day is the reaction day (first session after the announcement).
// true (EARNINGS-B): the tested day is the announcement date or the reaction day, whichever had more
// volume. The signal is still the reaction day's close, when both volumes are known.
function earningsSignals(stock, higherVolumeDay) {
  const out = [];
  for (const e of stock.earnings) {
    if (e.epsActual == null || e.epsEstimated == null || e.revenueActual == null || e.revenueEstimated == null) continue;
    if (!(e.epsActual > e.epsEstimated && e.revenueActual > e.revenueEstimated)) continue;
    const r = firstAfter(stock.dates, e.date); // reaction day
    if (r >= stock.dates.length || daysBetween(e.date, stock.dates[r]) > 5) continue;
    const onDate = higherVolumeDay && r > 0 && stock.dates[r - 1] === e.date && stock.v[r - 1] > stock.v[r];
    const d = onDate ? r - 1 : r; // tested day
    if (d < 30) continue;
    let avg = 0;
    for (let k = d - 30; k < d; k++) avg += stock.v[k] / 30;
    const move = stock.c[d] / stock.c[d - 1] - 1;
    if (!(move >= 0.05 && avg > 0 && stock.v[d] >= 2 * avg)) continue;
    out.push({
      s: r,
      info: {
        announced: e.date, epsActual: e.epsActual, epsEstimated: e.epsEstimated,
        revenueActual: e.revenueActual, revenueEstimated: e.revenueEstimated,
        reactionDay: stock.dates[d], prevClose: stock.c[d - 1], close: stock.c[d], move,
        volume: stock.v[d], avgVolume30: avg,
      },
      plan: entry => afterBars(stock, entry, 60, '60 trading days'),
    });
  }
  return out;
}

// Session on which a grade dated `date` first counts: the first trading day after it.
function gradeSession(stock, date) {
  const i = firstAfter(stock.dates, date);
  return i < stock.dates.length && daysBetween(date, stock.dates[i]) <= 5 ? i : -1;
}

function analystSignals(stock) {
  const out = [];
  if (!stock.industry || /biotech/i.test(stock.industry)) return out;
  const downs = new Set(stock.grades.filter(g => g.action === 'downgrade').map(g => gradeSession(stock, g.date)).filter(i => i >= 0));
  const downSorted = [...downs].sort((a, b) => a - b);
  for (const g of stock.grades) {
    if (g.action !== 'upgrade') continue;
    const s = gradeSession(stock, g.date);
    if (s < 0 || stock.sma50[s] === null || !(stock.c[s] > stock.sma50[s]) || downs.has(s)) continue;
    out.push({
      s,
      info: {
        gradeDate: g.date, firm: g.gradingCompany, previousGrade: g.previousGrade, newGrade: g.newGrade,
        signalDay: stock.dates[s], close: stock.c[s], sma50: stock.sma50[s], industry: stock.industry,
      },
      plan: entry => {
        const limit = afterBars(stock, entry, 63, '63 trading days');
        const d = downSorted.find(i => i >= entry);
        return d !== undefined && d + 1 <= limit.idx ? nextOpen(stock, d, `downgrade visible ${stock.dates[d]}`) : limit;
      },
    });
  }
  return out;
}

// Applies the optional stop between entry and the planned exit and prices the trade.
function execute(stock, entry, plan, useStop) {
  const price = stock.o[entry];
  if (useStop) {
    const stop = price * (1 - C.STOP);
    for (let k = entry; k <= plan.idx; k++) {
      if (k > entry && stock.o[k] <= stop) return { idx: k, at: 'open', price: stock.o[k], reason: 'stop (gap)' };
      if (k === plan.idx && plan.at === 'open') break; // already sold at this open
      if (stock.l[k] <= stop) return { idx: k, at: 'intraday', price: stop, reason: 'stop' };
    }
  }
  return { ...plan, price: plan.at === 'open' ? stock.o[plan.idx] : stock.c[plan.idx] };
}

function makeTrade(spy, stock, signalIdx, entry, exit) {
  const i = spy.idx.get(stock.dates[entry]), j = spy.idx.get(stock.dates[exit.idx]);
  const ret = exit.price / stock.o[entry] - 1 - C.COST;
  const spyRet = i === undefined || j === undefined ? null : (exit.at === 'open' ? spy.o[j] : spy.c[j]) / spy.o[i] - 1;
  return {
    stock, symbol: stock.symbol, delisted: stock.delisted,
    signalIdx, entry, exit: exit.idx, exitAt: exit.at, reason: exit.reason,
    signalDate: stock.dates[signalIdx], entryDate: stock.dates[entry], exitDate: stock.dates[exit.idx],
    entryPrice: stock.o[entry], exitPrice: exit.price,
    days: exit.idx - entry + (exit.at === 'open' ? 0 : 1),
    ret, spyRet, excess: spyRet === null ? null : ret - spyRet,
  };
}

// One open position per symbol.
function runStrategy(spy, stocks, name, useStop, ranks) {
  return simulate(spy, stocks, stock => name === 'TREND' ? trendSignals(stock, ranks)
    : name === 'EARNINGS' ? earningsSignals(stock, false)
    : name === 'EARNINGS-B' ? earningsSignals(stock, true) : analystSignals(stock), useStop);
}

function simulate(spy, stocks, signalsFor, useStop) {
  const trades = [];
  for (const stock of stocks) {
    const signals = signalsFor(stock);
    signals.sort((a, b) => a.s - b.s);
    let openUntil = -1;
    for (const sig of signals) {
      const entry = sig.s + 1;
      if (sig.s < openUntil || entry >= stock.dates.length) continue;
      if (stock.dates[sig.s] < C.SIGNALS_FROM || !stock.eligible[sig.s]) continue;
      const planned = sig.plan(entry);
      const exit = execute(stock, entry, planned, useStop);
      const t = makeTrade(spy, stock, sig.s, entry, exit);
      t.planBars = planned.idx - entry;
      t.planAt = planned.at;
      t.info = sig.info;
      t.adv30 = stock.adv30[sig.s];
      t.rawClose = stock.rawClose[sig.s];
      trades.push(t);
      openUntil = exit.idx;
    }
  }
  return trades.sort((a, b) => a.entryDate < b.entryDate ? -1 : a.entryDate > b.entryDate ? 1 : a.symbol < b.symbol ? -1 : 1);
}

// Eligible (stock, bar) pairs per signal date, and the entry days available in each month.
function controlPool(spy, stocks, floor = 0) {
  const byDate = new Map(), months = new Map();
  for (const stock of stocks) {
    for (let i = 0; i + 1 < stock.dates.length; i++) {
      if (!stock.eligible[i] || stock.dates[i] < C.SIGNALS_FROM || !(stock.adv30[i] > floor)) continue;
      if (!byDate.has(stock.dates[i])) byDate.set(stock.dates[i], []);
      byDate.get(stock.dates[i]).push([stock, i]);
    }
  }
  for (let k = 1; k < spy.dates.length; k++) {
    if (!byDate.has(spy.dates[k - 1])) continue;
    const m = spy.dates[k].slice(0, 7);
    if (!months.has(m)) months.set(m, []);
    months.get(m).push(spy.dates[k - 1]); // signal days whose next session is in month m
  }
  return { byDate, months };
}

// Same number of entries per month and same planned holding periods, random stock and day.
function randomRun(spy, pool, template, useStop, seed, clip) {
  const r = rng(seed), held = new Map(), trades = [];
  let dropped = 0;
  for (const t of template) {
    const days = pool.months.get(t.entryDate.slice(0, 7));
    let placed = false;
    for (let attempt = 0; days && attempt < 50 && !placed; attempt++) {
      const list = pool.byDate.get(days[Math.floor(r() * days.length)]);
      const [stock, i] = list[Math.floor(r() * list.length)];
      const entry = i + 1;
      const end = entry + t.planBars;
      let planned = end < stock.dates.length ? { idx: end, at: t.planAt, reason: 'random' } : lastBar(stock);
      if (clip) planned = clip(stock, entry, planned);
      const spans = held.get(stock.symbol) || [];
      if (spans.some(([a, b]) => entry <= b && planned.idx >= a)) continue;
      const exit = execute(stock, entry, planned, useStop);
      spans.push([entry, exit.idx]);
      held.set(stock.symbol, spans);
      trades.push(makeTrade(spy, stock, i, entry, exit));
      placed = true;
    }
    if (!placed) dropped++;
  }
  return { trades, dropped };
}

// Equal weight across all positions open each day; cash (0%) when none are.
function portfolio(spy, trades) {
  const sum = new Float64Array(spy.dates.length), n = new Int32Array(spy.dates.length);
  for (const t of trades) {
    const s = t.stock;
    for (let k = t.entry; k <= t.exit; k++) {
      const j = spy.idx.get(s.dates[k]);
      if (j === undefined) continue;
      const from = k === t.entry ? s.o[k] : s.c[k - 1];
      const to = k === t.exit ? t.exitPrice : s.c[k];
      sum[j] += to / from - 1 - (k === t.exit ? C.COST : 0);
      n[j]++;
    }
  }
  return yearly(spy, j => n[j] ? sum[j] / n[j] : 0, n);
}

function spyPortfolio(spy) {
  return yearly(spy, j => spy.c[j] / spy.c[j - 1] - 1);
}

function yearly(spy, dayReturn, counts) {
  const years = {};
  let all = 1, peak = 1, maxDD = 0, first = null;
  let peakDate = null, under = { days: 0, from: null, to: null, recovered: true };
  for (let j = 1; j < spy.dates.length; j++) {
    if (spy.dates[j] < C.SIGNALS_FROM) continue;
    if (first === null) first = spy.dates[j];
    const year = spy.dates[j].slice(0, 4);
    const y = years[year] || (years[year] = { equity: 1, peak: 1, maxDD: 0, positions: 0, days: 0 });
    const r = dayReturn(j);
    y.equity *= 1 + r; y.peak = Math.max(y.peak, y.equity); y.maxDD = Math.min(y.maxDD, y.equity / y.peak - 1);
    y.days++; if (counts) y.positions += counts[j];
    all *= 1 + r;
    const atPeak = all >= peak;
    peak = Math.max(peak, all); maxDD = Math.min(maxDD, all / peak - 1);
    // Count a stretch below the peak up to the day it is regained, or to the end of the data.
    const stretch = peakDate ? daysBetween(peakDate, spy.dates[j]) : 0;
    const below = !atPeak || (peakDate && spy.idx.get(peakDate) < j - 1);
    if (below && stretch > under.days) under = { days: stretch, from: peakDate, to: spy.dates[j], recovered: atPeak };
    if (atPeak || !peakDate) peakDate = spy.dates[j];
  }
  const span = daysBetween(first, spy.dates[spy.dates.length - 1]) / 365.25;
  return { years, total: all - 1, cagr: Math.pow(all, 1 / span) - 1, maxDD, under };
}

module.exports = { STRATEGIES, rankStocks, trendEntry, trendExit, simulate, monthlyChecks, lastBar, nextOpen, afterBars, gradeSession, trendRanks, runStrategy, controlPool, randomRun, portfolio, spyPortfolio };
