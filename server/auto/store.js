// Database access for the auto_* tables. The auto accounts write nowhere else.
const { pool } = require('../db');

const DATE = col => `TO_CHAR(${col}, 'YYYY-MM-DD')`;

async function loadPrices() {
  const { rows } = await pool.query(
    `SELECT symbol, ${DATE('date')} AS date, open, high, low, close, volume, raw_close AS "rawClose", raw_volume AS "rawVolume"
     FROM auto_prices ORDER BY symbol, date`);
  const cache = new Map();
  for (const { symbol, ...bar } of rows) {
    if (!cache.has(symbol)) cache.set(symbol, []);
    cache.get(symbol).push(bar);
  }
  return cache;
}

// Runs fn inside a transaction.
async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

const PRICE_COLUMNS = ['date', 'open', 'high', 'low', 'close', 'volume', 'rawClose', 'rawVolume'];

function savePrices(symbol, rows, replace) {
  return transaction(async client => {
    if (replace) await client.query('DELETE FROM auto_prices WHERE symbol = $1', [symbol]);
    await client.query(
      `INSERT INTO auto_prices (symbol, date, open, high, low, close, volume, raw_close, raw_volume)
       SELECT $1, * FROM unnest($2::date[], $3::float8[], $4::float8[], $5::float8[], $6::float8[], $7::float8[], $8::float8[], $9::float8[])
       ON CONFLICT (symbol, date) DO UPDATE SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low,
         close = EXCLUDED.close, volume = EXCLUDED.volume, raw_close = EXCLUDED.raw_close, raw_volume = EXCLUDED.raw_volume`,
      [symbol, ...PRICE_COLUMNS.map(c => rows.map(r => r[c] ?? null))]);
  });
}

async function getState(client = pool, lock = false) {
  const { rows } = await client.query(
    `SELECT ${DATE('last_day')} AS "lastDay", last_run_at AS "lastRunAt", status, error_count AS "errorCount", message
     FROM auto_state WHERE id = 1${lock ? ' FOR UPDATE' : ''}`);
  return rows[0];
}

async function setRun(status, errorCount, message) {
  await pool.query('UPDATE auto_state SET last_run_at = NOW(), status = $1, error_count = $2, message = $3 WHERE id = 1',
    [status, errorCount, message]);
}

const setLastDay = (client, day) => client.query('UPDATE auto_state SET last_day = $1 WHERE id = 1', [day]);

// property -> column, for the fields that change after a position is created
const UPDATABLE = {
  status: 'status', entryDate: 'entry_date', entryPrice: 'entry_price', entryAdj: 'entry_adj',
  exitSignalDate: 'exit_signal_date', exitDate: 'exit_date', exitAt: 'exit_at', exitPrice: 'exit_price',
  exitReason: 'exit_reason', lastDate: 'last_date', lastPrice: 'last_price', ret: 'ret', spyRet: 'spy_ret',
};
const DATE_COLUMNS = new Set(['entry_date', 'exit_signal_date', 'exit_date', 'last_date']);

async function loadPositions(client = pool) {
  const columns = Object.entries(UPDATABLE).map(([key, col]) => `${DATE_COLUMNS.has(col) ? DATE(col) : col} AS "${key}"`);
  const { rows } = await client.query(
    `SELECT id, account_id AS account, symbol, ${DATE('signal_date')} AS "signalDate", record, caught_up AS "caughtUp",
       shadows, twin_id AS "twinId", ${columns.join(', ')}
     FROM auto_positions ORDER BY id`);
  const byId = new Map(rows.map(p => [p.id, p]));
  for (const p of rows) if (p.twinId) p.twin = byId.get(p.twinId);
  return rows;
}

async function updatePosition(client, p) {
  const keys = Object.keys(UPDATABLE);
  await client.query(
    `UPDATE auto_positions SET ${keys.map((k, i) => `${UPDATABLE[k]} = $${i + 2}`).join(', ')} WHERE id = $1`,
    [p.id, ...keys.map(k => p[k] ?? null)]);
}

// New positions, each twin before its shadow so that the shadow can point at it.
async function insertPositions(client, positions) {
  for (const p of positions) {
    const { rows } = await client.query(
      `INSERT INTO auto_positions (account_id, symbol, status, signal_date, record, caught_up, shadows, twin_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (account_id, symbol, signal_date) DO NOTHING RETURNING id`,
      [p.account, p.symbol, p.status, p.signalDate, JSON.stringify(p.record), p.caughtUp, p.shadows ?? null, p.twin?.id ?? null]);
    p.id = rows[0]?.id;
  }
}

async function addErrors(client, errors) {
  for (const e of errors) {
    await client.query(
      `INSERT INTO auto_errors (day, symbol, held, message) VALUES ($1, $2, $3, $4)
       ON CONFLICT (day, symbol) DO NOTHING`, [e.day, e.symbol, e.held, e.message]);
  }
}

async function getErrors(limit = 50) {
  const { rows } = await pool.query(
    `SELECT ${DATE('day')} AS day, symbol, held, message FROM auto_errors ORDER BY day DESC, held DESC, symbol LIMIT $1`, [limit]);
  return rows;
}

module.exports = {
  loadPrices, savePrices, transaction, getState, setRun, setLastDay,
  loadPositions, updatePosition, insertPositions, addErrors, getErrors,
};
