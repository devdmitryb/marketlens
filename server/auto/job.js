// The daily run: update the price cache, then process every unprocessed session in order.
const cron = require('node-cron');
const { classifyGrade } = require('../signals');
const { redact } = require('../redact');
const calendar = require('./calendar');
const C = require('./config');
const { processDay, isActive } = require('./rules');
const { refresh, toStock } = require('./prices');
const universe = require('./universe.json');

const symbols = universe.symbols.map(x => x.symbol);
const meta = new Map(universe.symbols.map(x => [x.symbol, x]));

// Buy grades dated in the 90 days before the signal day.
function countBuys(grades, day) {
  const from = new Date(Date.parse(day) - 90 * 864e5).toISOString().slice(0, 10);
  return grades.filter(g => g.date >= from && g.date < day && classifyGrade(g.newGrade) === 'buy').length;
}

// Writes the grade count into the new positions' records; returns symbol -> error.
async function addGrades(api, positions, day) {
  const failures = new Map();
  for (const symbol of new Set(positions.map(p => p.symbol))) {
    try {
      const buys = countBuys(await api.grades(symbol), day);
      for (const p of positions) if (p.symbol === symbol) p.record.buyGrades90d = buys;
    } catch (e) {
      failures.set(symbol, `grades: ${e.message}`);
    }
  }
  return failures;
}

// Which symbols failed for this day, and the share of trading stocks without its bar.
function dayProblems(spy, stocks, day, fetchErrors) {
  const limit = spy.dates[Math.max(0, spy.idx.get(day) - C.STOPPED_AFTER_SESSIONS)];
  const failed = new Set();
  let live = 0, missing = 0;
  for (const symbol of symbols) {
    const s = stocks.get(symbol);
    const has = !!s && s.idx.has(day);
    if (!has && fetchErrors.has(symbol)) failed.add(symbol);
    // Only a fetch failure or a stock that traded recently can be missing; one that is not listed
    // yet or stopped trading long ago is not.
    if (!has && !fetchErrors.has(symbol) && !s?.dates.some(d => d >= limit && d < day)) continue;
    live++;
    if (!has) missing++;
  }
  return { failed, share: live ? missing / live : 1 };
}

const snapshot = p => JSON.stringify({ ...p, twin: undefined });

async function run({ store, api, now = new Date(), log = m => console.log(`[auto] ${m}`), start = C.START }) {
  const state = await store.getState();
  const expected = calendar.lastCompleteSession(now);
  // First ever run: begin at the start date, or at the last session while the start is still ahead.
  const after = state.lastDay ?? calendar.prevSession(expected < start ? expected : start);
  if (after >= expected) return { status: 'up to date', days: [] };

  const cache = await store.loadPrices();
  const update = (list, upTo) => refresh({ api, cache, symbols: list, upTo, save: store.savePrices, log });
  // SPY first: it says which sessions exist. Without a new one the other symbols are not fetched.
  const spyErrors = await update(['SPY'], expected);
  const spy = cache.get('SPY')?.length ? toStock('SPY', cache.get('SPY')) : null;
  const sessions = spy ? spy.dates.filter(d => d > after && d <= expected) : [];
  if (!sessions.length) {
    const why = spyErrors.get('SPY') || `no SPY bar for ${expected} yet`;
    await store.setRun('waiting', spyErrors.size, redact(why));
    return { status: 'waiting', days: [] };
  }
  const fetchErrors = await update(symbols, sessions[sessions.length - 1]);
  const stocks = new Map(symbols.filter(s => cache.get(s)?.length).map(s => [s, toStock(s, cache.get(s))]));

  const done = [];
  let waiting = null, errorCount = fetchErrors.size;
  for (const day of sessions) {
    const late = calendar.afterNextOpen(day, now);
    const { failed, share } = dayProblems(spy, stocks, day, fetchErrors);
    const positions = await store.loadPositions();
    const held = new Set(positions.filter(isActive).map(p => p.symbol));
    if (!late && (share > C.MAX_MISSING_SHARE || [...held].some(s => failed.has(s)))) {
      waiting = `${day}: data incomplete (${failed.size} fetches failed), retrying until the next open`;
      break;
    }
    const before = new Map(positions.map(p => [p.id, snapshot(p)]));
    const fresh = processDay({ day, spy, stocks, positions, failed, meta, start });
    for (const p of fresh) p.caughtUp = late;
    const gradeErrors = await addGrades(api, fresh, day);
    errorCount += gradeErrors.size;
    if (gradeErrors.size && !late) {
      waiting = `${day}: grades not available for ${gradeErrors.size} symbols, retrying until the next open`;
      break;
    }
    const errors = [
      ...[...failed].map(s => ({ day, symbol: s, held: held.has(s), message: redact(fetchErrors.get(s)) })),
      ...[...gradeErrors].map(([s, m]) => ({ day, symbol: s, held: held.has(s), message: redact(m) })),
    ];
    await store.transaction(async client => {
      const current = await store.getState(client, true);
      if (current.lastDay && current.lastDay >= day) return; // another instance got here first
      for (const p of positions) {
        if (before.get(p.id) !== snapshot(p)) await store.updatePosition(client, p);
      }
      await store.insertPositions(client, fresh);
      await store.addErrors(client, errors);
      await store.setLastDay(client, day);
    });
    done.push(day);
    log(`${day}: ${fresh.length} new signals${late ? ' (caught up)' : ''}, ${errors.length} errors`);
  }

  const status = waiting ? 'waiting' : errorCount ? 'ok with errors' : 'ok';
  await store.setRun(status, errorCount, waiting || (done.length ? `processed up to ${done[done.length - 1]}` : null));
  return { status, days: done };
}

let running = false;

async function runSafely() {
  if (running) return;
  running = true;
  try {
    const store = require('./store');
    try {
      await run({ store, api: require('./api') });
    } catch (e) {
      console.error('[auto] run failed:', redact(e.message));
      await store.setRun('error', 1, redact(e.message));
    }
  } catch (e) {
    console.error('[auto] could not store the status:', redact(e.message));
  } finally {
    running = false;
  }
}

// Hourly at :40. A run with nothing to do makes no FMP call, so this is also the retry and catch-up
// schedule; the first attempt after a close is at 18:40 ET.
function startAutoJob() {
  cron.schedule('40 * * * *', runSafely, { timezone: 'America/New_York' });
  setTimeout(runSafely, 3 * 60 * 1000); // after the other startup jobs
  console.log('[auto] Job scheduled');
}

module.exports = { run, startAutoJob, countBuys };
