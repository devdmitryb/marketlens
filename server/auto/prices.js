// Own price cache: what to fetch, split detection, and the backtest's indicator builder.
const { buildStock } = require('../../backtest-research/data');
const C = require('./config');

const OVERLAP_BARS = 5;   // bars fetched again to notice a re-adjusted history
const TOLERANCE = 0.005;
const MAX_FAILURES_IN_A_ROW = 30;

const clean = (rows, upTo) => rows
  .filter(b => b.date <= upTo && b.open > 0 && b.close > 0 && b.high > 0 && b.low > 0)
  .sort((a, b) => a.date < b.date ? -1 : 1);

// Cache rows from split-adjusted bars. `raw` maps date to the as-traded bar; without it the day is new
// and, with no split since, traded at the same price in both series.
function toRows(adjusted, raw) {
  return adjusted.map(b => {
    const r = raw ? raw.get(b.date) : null;
    const rawClose = raw ? (r ? r.adjClose ?? r.close : null) : b.close;
    const rawVolume = raw ? (r ? r.volume : null) : b.volume;
    return { date: b.date, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume || 0, rawClose, rawVolume };
  });
}

async function loadFull(api, symbol, from, upTo) {
  const adjusted = clean(await api.bars(symbol, from), upTo);
  const raw = await api.rawBars(symbol, from);
  return toRows(adjusted, new Map(raw.map(b => [b.date, b])));
}

// What to store for one symbol and its complete series afterwards, or null if nothing is new.
async function fetchSymbol(api, symbol, have, upTo) {
  if (!have?.length) {
    const rows = await loadFull(api, symbol, C.FIRST_LOAD_FROM, upTo);
    return rows.length ? { rows, all: rows, replace: true } : null;
  }
  const from = have[Math.max(0, have.length - 1 - OVERLAP_BARS)].date;
  const adjusted = clean(await api.bars(symbol, from), upTo);
  const old = new Map(have.map(r => [r.date, r]));
  const changed = adjusted.some(b => {
    const o = old.get(b.date);
    return o && (Math.abs(b.close / o.close - 1) > TOLERANCE || Math.abs(b.open / o.open - 1) > TOLERANCE);
  });
  if (changed) {
    const rows = await loadFull(api, symbol, have[0].date, upTo);
    if (!rows.length) throw new Error('history changed but the full reload came back empty');
    return { rows, all: rows, replace: true };
  }
  const rows = toRows(adjusted.filter(b => b.date > have[have.length - 1].date), null);
  return rows.length ? { rows, all: [...have, ...rows], replace: false } : null;
}

// SPY answering means a run of failures belongs to those symbols and not to FMP.
async function fmpIsUp(api, upTo) {
  try {
    const from = new Date(Date.parse(upTo) - 10 * 864e5).toISOString().slice(0, 10);
    return (await api.bars('SPY', from)).length > 0;
  } catch {
    return false;
  }
}

// Brings `cache` (symbol -> rows) up to `upTo`. `save` is left out by the dry run.
// Returns symbol -> error message; one symbol's failure does not stop the others.
async function refresh({ api, cache, symbols, upTo, save, log = () => {} }) {
  const errors = new Map();
  let inARow = 0, done = 0, down = false;
  for (const symbol of symbols) {
    const have = cache.get(symbol);
    if (have?.length && have[have.length - 1].date >= upTo) continue;
    if (inARow >= MAX_FAILURES_IN_A_ROW) {
      down = !(await fmpIsUp(api, upTo));
      inARow = 0;
    }
    if (down) { errors.set(symbol, 'skipped: FMP appears to be down'); continue; }
    try {
      const got = await fetchSymbol(api, symbol, have, upTo);
      if (got) {
        if (save) await save(symbol, got.rows, got.replace);
        cache.set(symbol, got.all);
      }
      inARow = 0;
    } catch (e) {
      errors.set(symbol, e.message);
      inARow++;
    }
    if (++done % 100 === 0) log(`${done} symbols fetched, ${errors.size} failed`);
  }
  return errors;
}

function toStock(symbol, rows) {
  const raw = rows.map(r => ({ date: r.date, adjClose: r.rawClose, volume: r.rawVolume }));
  return buildStock(symbol, rows, raw, '9999-12-31');
}

module.exports = { refresh, toStock };
