// One trading day of the four accounts. Pure: no network, no database, no clock.
// Ranking, entry and exit rules are the backtest's own functions.
const E = require('../../backtest-research/engine');
const V = require('../../backtest-research/variants');
const B = require('../../backtest-research/config');
const { rng, firstAfter } = require('../../backtest-research/util');
const C = require('./config');

const ACTIVE = new Set(['pending', 'open', 'closing']);
const isActive = p => ACTIVE.has(p.status);

// Stable seed, so that a repeated run picks the same random stock.
function seedOf(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const lastIndexAt = (stock, day) => firstAfter(stock.dates, day) - 1;

function spyReturn(spy, p, date, at) {
  const i = spy.idx.get(p.entryDate), j = spy.idx.get(date);
  return i === undefined || j === undefined ? null : (at === 'open' ? spy.o[j] : spy.c[j]) / spy.o[i] - 1;
}

function close(spy, stock, p, j, at, reason) {
  p.status = 'closed';
  p.exitDate = stock.dates[j];
  p.exitAt = at;
  p.exitPrice = at === 'open' ? stock.o[j] : stock.c[j];
  p.exitReason = reason;
  p.lastDate = p.exitDate;
  p.lastPrice = p.exitPrice;
  p.ret = p.exitPrice / p.entryAdj - 1 - B.COST;
  p.spyRet = spyReturn(spy, p, p.exitDate, at);
}

// Fills the pending entry or exit of one position, applies the timed and "stopped trading" exits,
// and marks what stays open. A symbol whose data failed is left exactly as it was.
function advance({ day, spy, stocks, failed }, p) {
  if (p.twin) {
    if (p.twin.status === 'cancelled') { p.status = 'cancelled'; return; }
    if (p.twin.status === 'closed' && !p.exitSignalDate) {
      // A twin that stopped trading closed at an old bar; its shadow closes today.
      const stopped = p.twin.exitReason === 'stopped trading';
      p.exitSignalDate = stopped ? day : p.twin.exitDate;
      p.exitAt = stopped ? 'close' : p.twin.exitAt;
    }
  }
  const stock = stocks.get(p.symbol);
  if (!stock || failed.has(p.symbol)) return;
  const last = lastIndexAt(stock, day);
  if (last < 0) return;
  const limit = spy.dates[spy.idx.get(day) - C.STOPPED_AFTER_SESSIONS];
  const stopped = limit !== undefined && stock.dates[last] < limit;

  if (p.status === 'pending') {
    const next = firstAfter(stock.dates, p.signalDate);
    if (next > last) {
      if (stopped) p.status = 'cancelled';
      return;
    }
    p.status = 'open';
    p.entryDate = stock.dates[next];
    p.entryPrice = p.entryAdj = stock.o[next];
  }

  // Re-read the entry price from the current series, which a split may have rescaled.
  const entry = stock.idx.get(p.entryDate);
  if (entry !== undefined) p.entryAdj = stock.o[entry];

  if (p.twin && p.exitSignalDate) {
    const j = Math.max(stock.idx.get(p.exitSignalDate) ?? firstAfter(stock.dates, p.exitSignalDate), entry ?? 0);
    if (j <= last) return close(spy, stock, p, j, p.exitAt, 'twin closed');
  } else if (p.status === 'closing') {
    const j = firstAfter(stock.dates, p.exitSignalDate);
    if (j <= last) return close(spy, stock, p, j, 'open', p.exitReason);
  }
  if (p.account === 'pullback' && entry !== undefined && entry + V.PULLBACK_BARS - 1 <= last) {
    return close(spy, stock, p, entry + V.PULLBACK_BARS - 1, 'close', `${V.PULLBACK_BARS} trading days`);
  }
  if (stopped) return close(spy, stock, p, last, 'close', 'stopped trading');

  p.lastDate = stock.dates[last];
  p.lastPrice = stock.c[last];
  p.ret = p.lastPrice / p.entryAdj - 1 - B.COST;
  p.spyRet = spyReturn(spy, p, p.lastDate, 'close');
}

function entryRecord({ day, spy, stocks, meta }, symbol, rank) {
  const s = stocks.get(symbol), i = s.idx.get(day), j = spy.idx.get(day);
  const m = meta.get(symbol) || {};
  return {
    rank,
    momentum: i >= 252 ? V.momentum(s, i) : null,
    aboveSma200: s.sma200[i] === null ? null : s.c[i] / s.sma200[i] - 1,
    change5d: i >= 5 ? s.c[i] / s.c[i - 5] - 1 : null,
    dollarVolume: s.adv30[i],
    spyAbove200: spy.sma200[j] === null ? null : spy.c[j] > spy.sma200[j],
    buyGrades90d: null, // added by the job, which has to fetch the grades
    sector: m.sector || null,
    industry: m.industry || null,
  };
}

/**
 * positions: every position, each shadow carrying `twin` (the position it follows). Mutated.
 * failed: symbols whose data could not be fetched for this day.
 * check: whether TREND and TOP 20 rank today; by default on the first session of a month.
 * Returns the new positions, all pending.
 */
function processDay({ day, spy, stocks, positions, failed, meta, start, check }) {
  const ctx = { day, spy, stocks, failed, meta };
  const list = [...stocks.values()].filter(s => !failed.has(s.symbol));
  const d = spy.idx.get(day);
  const monthly = check ?? (d > 0 && spy.dates[d - 1].slice(0, 7) !== day.slice(0, 7));
  const live = day >= start;

  const primaries = positions.filter(p => !p.twin && isActive(p));
  for (const p of primaries) advance(ctx, p);

  const ranks = live && monthly ? E.rankStocks(list, day) : null;
  const hold = live && monthly ? V.top20Hold(list, day) : null;
  if (live && monthly) {
    for (const p of primaries) {
      if (p.status !== 'open' || failed.has(p.symbol)) continue;
      const s = stocks.get(p.symbol), j = s?.idx.get(day);
      let reason = null;
      if (p.account === 'trend' && ranks && j !== undefined) reason = E.trendExit(s, j, day, ranks.holdCut);
      if (p.account === 'top20' && hold.length && !hold.includes(p.symbol)) reason = `not in top 20 on ${day}`;
      if (reason) Object.assign(p, { status: 'closing', exitSignalDate: day, exitReason: reason });
    }
  }
  for (const p of positions.filter(x => x.twin && isActive(x))) advance(ctx, p);
  if (!live) return [];

  const cross = V.crossSection(list, day, () => true, V.momentum);
  const momentumRank = new Map(cross.map((r, k) => [r.symbol, k + 1]));
  const candidates = [];
  if (ranks) {
    for (const [symbol, rank] of ranks.top) {
      const s = stocks.get(symbol);
      if (E.trendEntry(s, s.idx.get(day))) candidates.push({ account: 'trend', symbol, rank });
    }
  }
  if (hold) hold.forEach((symbol, k) => candidates.push({ account: 'top20', symbol, rank: k + 1 }));
  const top = V.topTenth(cross);
  for (const symbol of top) {
    const s = stocks.get(symbol);
    if (V.pullbackFall(s, s.idx.get(day), top) !== null) {
      candidates.push({ account: 'pullback', symbol, rank: momentumRank.get(symbol) });
    }
  }

  const held = new Set(positions.filter(isActive).map(p => `${p.account} ${p.symbol}`));
  const fresh = [];
  const add = (account, symbol, rank, extra) => {
    held.add(`${account} ${symbol}`);
    const p = { account, symbol, status: 'pending', signalDate: day, record: entryRecord(ctx, symbol, rank), ...extra };
    fresh.push(p);
    return p;
  };
  const eligible = list.filter(s => s.eligible[s.idx.get(day)]).map(s => s.symbol).sort();
  for (const { account, symbol, rank } of candidates) {
    if (held.has(`${account} ${symbol}`)) continue;
    const twin = add(account, symbol, rank);
    const pool = eligible.filter(x => x !== symbol && !held.has(`random ${x}`));
    if (!pool.length) continue;
    const pick = pool[Math.floor(rng(seedOf(`${account}|${symbol}|${day}`))() * pool.length)];
    add('random', pick, momentumRank.get(pick) ?? null, { twin, shadows: account });
  }
  return fresh;
}

module.exports = { processDay, isActive };
