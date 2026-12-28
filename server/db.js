// PostgreSQL connection via Supabase
const { Pool }  = require('pg');
const bcrypt    = require('bcrypt');
const { ACCOUNTS: AUTO_ACCOUNTS } = require('./auto/config');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required for Supabase
});

// Test connection on startup
pool.query('SELECT NOW()').then(() => {
  console.log('✅ PostgreSQL connected (Supabase)');
}).catch(err => {
  console.error('❌ PostgreSQL connection failed:', err.message);
});

// ── Schema setup ──────────────────────────────────────────────────
async function initSchema() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        username      TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        display_name  TEXT,
        email         TEXT,
        role          TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        last_active   TIMESTAMPTZ
      );
      ALTER TABLE users ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS watchlist (
        id         SERIAL PRIMARY KEY,
        symbol     TEXT NOT NULL UNIQUE,
        added_at   TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS portfolio (
        id         SERIAL PRIMARY KEY,
        data       JSONB NOT NULL DEFAULT '{"open":[],"closed":[]}'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE portfolio ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS practice (
        id         SERIAL PRIMARY KEY,
        data       JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE practice ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS signals (
        id         SERIAL PRIMARY KEY,
        symbol     TEXT NOT NULL UNIQUE,
        data       JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE signals ENABLE ROW LEVEL SECURITY;

      ALTER TABLE signals ADD COLUMN IF NOT EXISTS volume_signal TEXT;
      ALTER TABLE signals ADD COLUMN IF NOT EXISTS combined_signal TEXT;
      ALTER TABLE signals ADD COLUMN IF NOT EXISTS analyst_accuracy JSONB;

      CREATE TABLE IF NOT EXISTS signal_log (
        id         SERIAL PRIMARY KEY,
        symbol     TEXT NOT NULL,
        new_signal TEXT,
        old_signal TEXT,
        reason     TEXT,
        source     TEXT DEFAULT 'server',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE signal_log ENABLE ROW LEVEL SECURITY;

      ALTER TABLE signal_log ADD COLUMN IF NOT EXISTS price NUMERIC;

      CREATE TABLE IF NOT EXISTS signal_events (
        id            SERIAL PRIMARY KEY,
        symbol        TEXT NOT NULL,
        event_type    TEXT NOT NULL,
        signal        TEXT,
        volume_signal TEXT,
        price         NUMERIC,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE signal_events ENABLE ROW LEVEL SECURITY;
      CREATE INDEX IF NOT EXISTS signal_events_symbol_idx ON signal_events(symbol);
      CREATE INDEX IF NOT EXISTS signal_events_created_at_idx ON signal_events(created_at DESC);

      CREATE TABLE IF NOT EXISTS screener (
        id           SERIAL PRIMARY KEY,
        news_url     TEXT NOT NULL UNIQUE,
        symbol       TEXT,
        data         JSONB NOT NULL,
        upside_data  JSONB,
        published_at TIMESTAMPTZ,
        created_at   TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE screener ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS quotes_cache (
        symbol     TEXT PRIMARY KEY,
        data       JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE quotes_cache ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS grades_cache (
        symbol     TEXT PRIMARY KEY,
        data       JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE grades_cache ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS target_cache (
        symbol     TEXT PRIMARY KEY,
        data       JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE target_cache ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS price_history (
        symbol      TEXT NOT NULL,
        date        DATE NOT NULL,
        open        NUMERIC,
        high        NUMERIC,
        low         NUMERIC,
        close       NUMERIC NOT NULL,
        volume      BIGINT,
        updated_at  TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (symbol, date)
      );
      ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
      CREATE INDEX IF NOT EXISTS price_history_symbol_date_idx ON price_history(symbol, date DESC);

      CREATE TABLE IF NOT EXISTS earnings_cache (
        symbol     TEXT PRIMARY KEY,
        data       JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE earnings_cache ENABLE ROW LEVEL SECURITY;

      CREATE TABLE IF NOT EXISTS target_history (
        symbol            TEXT NOT NULL,
        date              DATE NOT NULL DEFAULT CURRENT_DATE,
        target_high       NUMERIC,
        target_low        NUMERIC,
        target_consensus  NUMERIC,
        target_median     NUMERIC,
        PRIMARY KEY (symbol, date)
      );
      ALTER TABLE target_history ENABLE ROW LEVEL SECURITY;
    `);

    await migrateToMultiUser(client);
    await client.query(AUTO_SCHEMA);

    console.log('[db] Schema ready ✅');
  } finally {
    client.release();
  }
}

// ── Auto accounts (server/auto): written only by their own daily job ──
const AUTO_SCHEMA = `
  CREATE TABLE IF NOT EXISTS auto_accounts (
    id    TEXT PRIMARY KEY,
    name  TEXT NOT NULL
  );
  ALTER TABLE auto_accounts ENABLE ROW LEVEL SECURITY;
  INSERT INTO auto_accounts (id, name) VALUES
    ${AUTO_ACCOUNTS.map(a => `('${a.id}', '${a.name}')`).join(', ')}
  ON CONFLICT (id) DO NOTHING;

  CREATE TABLE IF NOT EXISTS auto_positions (
    id               SERIAL PRIMARY KEY,
    account_id       TEXT NOT NULL REFERENCES auto_accounts(id),
    symbol           TEXT NOT NULL,
    status           TEXT NOT NULL CHECK (status IN ('pending', 'open', 'closing', 'closed', 'cancelled')),
    signal_date      DATE NOT NULL,
    entry_date       DATE,
    entry_price      DOUBLE PRECISION,
    entry_adj        DOUBLE PRECISION,
    exit_signal_date DATE,
    exit_date        DATE,
    exit_at          TEXT,
    exit_price       DOUBLE PRECISION,
    exit_reason      TEXT,
    last_date        DATE,
    last_price       DOUBLE PRECISION,
    ret              DOUBLE PRECISION,
    spy_ret          DOUBLE PRECISION,
    record           JSONB NOT NULL,
    caught_up        BOOLEAN NOT NULL DEFAULT FALSE,
    shadows          TEXT REFERENCES auto_accounts(id),
    twin_id          INTEGER UNIQUE REFERENCES auto_positions(id),
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (account_id, symbol, signal_date)
  );
  ALTER TABLE auto_positions ENABLE ROW LEVEL SECURITY;

  CREATE TABLE IF NOT EXISTS auto_prices (
    symbol     TEXT NOT NULL,
    date       DATE NOT NULL,
    open       DOUBLE PRECISION NOT NULL,
    high       DOUBLE PRECISION NOT NULL,
    low        DOUBLE PRECISION NOT NULL,
    close      DOUBLE PRECISION NOT NULL,
    volume     DOUBLE PRECISION,
    raw_close  DOUBLE PRECISION,
    raw_volume DOUBLE PRECISION,
    PRIMARY KEY (symbol, date)
  );
  ALTER TABLE auto_prices ENABLE ROW LEVEL SECURITY;

  CREATE TABLE IF NOT EXISTS auto_state (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    last_day    DATE,
    last_run_at TIMESTAMPTZ,
    status      TEXT,
    error_count INTEGER NOT NULL DEFAULT 0,
    message     TEXT
  );
  ALTER TABLE auto_state ENABLE ROW LEVEL SECURITY;
  INSERT INTO auto_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

  CREATE TABLE IF NOT EXISTS auto_errors (
    day     DATE NOT NULL,
    symbol  TEXT NOT NULL,
    held    BOOLEAN NOT NULL DEFAULT FALSE,
    message TEXT,
    PRIMARY KEY (day, symbol)
  );
  ALTER TABLE auto_errors ENABLE ROW LEVEL SECURITY;
`;

// ── Multiuser migration: add user_id, backfill onto a bootstrap admin ──
async function migrateToMultiUser(client) {
  try {
    await client.query('BEGIN');

    await client.query('ALTER TABLE watchlist ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');
    await client.query('ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');
    await client.query('ALTER TABLE practice  ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');

    // Symbols are now scoped per user, not global
    await client.query('ALTER TABLE watchlist DROP CONSTRAINT IF EXISTS watchlist_symbol_key');

    // Bootstrap admin user from APP_PASSWORD (only if no users exist yet)
    const { rows: userCountRows } = await client.query('SELECT COUNT(*)::int AS count FROM users');
    let adminId = null;

    if (userCountRows[0].count === 0) {
      if (process.env.APP_PASSWORD) {
        const passwordHash = await bcrypt.hash(process.env.APP_PASSWORD, 10);
        const { rows } = await client.query(
          `INSERT INTO users (username, password_hash, display_name, role)
           VALUES ($1, $2, $3, 'admin') RETURNING id`,
          [process.env.ADMIN_USERNAME || 'admin', passwordHash, 'Admin']
        );
        adminId = rows[0].id;
        console.log(`[db] Bootstrapped admin user '${process.env.ADMIN_USERNAME || 'admin'}' (id=${adminId})`);
      } else {
        console.warn('[db] APP_PASSWORD not set — skipping admin bootstrap; user_id backfill deferred to next startup');
      }
    } else {
      const { rows } = await client.query(`SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1`);
      adminId = rows[0]?.id ?? null;
    }

    if (adminId) {
      await client.query('UPDATE watchlist SET user_id = $1 WHERE user_id IS NULL', [adminId]);
      await client.query('UPDATE portfolio SET user_id = $1 WHERE user_id IS NULL', [adminId]);
      await client.query('UPDATE practice  SET user_id = $1 WHERE user_id IS NULL', [adminId]);
    }

    // Only enforce NOT NULL + uniqueness once every row is backfilled —
    // otherwise leave nullable and self-heal on a later startup
    const { rows: nullCheckRows } = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM watchlist WHERE user_id IS NULL)::int AS watchlist,
        (SELECT COUNT(*) FROM portfolio WHERE user_id IS NULL)::int AS portfolio,
        (SELECT COUNT(*) FROM practice  WHERE user_id IS NULL)::int AS practice
    `);
    const nulls = nullCheckRows[0];

    if (nulls.watchlist === 0) {
      await client.query('ALTER TABLE watchlist ALTER COLUMN user_id SET NOT NULL');
      await client.query('CREATE UNIQUE INDEX IF NOT EXISTS watchlist_user_symbol_idx ON watchlist(user_id, symbol)');
    } else {
      console.warn(`[db] watchlist: ${nulls.watchlist} row(s) missing user_id — deferring NOT NULL/index`);
    }

    if (nulls.portfolio === 0) {
      await client.query('ALTER TABLE portfolio ALTER COLUMN user_id SET NOT NULL');
      await client.query('CREATE UNIQUE INDEX IF NOT EXISTS portfolio_user_idx ON portfolio(user_id)');
    } else {
      console.warn(`[db] portfolio: ${nulls.portfolio} row(s) missing user_id — deferring NOT NULL/index`);
    }

    if (nulls.practice === 0) {
      await client.query('ALTER TABLE practice ALTER COLUMN user_id SET NOT NULL');
      await client.query('CREATE UNIQUE INDEX IF NOT EXISTS practice_user_idx ON practice(user_id)');
    } else {
      console.warn(`[db] practice: ${nulls.practice} row(s) missing user_id — deferring NOT NULL/index`);
    }

    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  }
}

// ── Helper functions ──────────────────────────────────────────────

// Resolves the implicit user for callers that don't pass userId yet
// (Phase 1: no JWT wiring, so index.js/cron.js keep calling these unchanged)
let cachedAdminId = null;
async function getDefaultUserId() {
  if (cachedAdminId) return cachedAdminId;
  const res = await pool.query(`SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1`);
  cachedAdminId = res.rows[0]?.id ?? null;
  return cachedAdminId;
}

// Watchlist
async function getWatchlist(userId) {
  const uid = userId ?? await getDefaultUserId();
  const res = await pool.query('SELECT symbol FROM watchlist WHERE user_id = $1 ORDER BY added_at', [uid]);
  return res.rows.map(r => r.symbol);
}

async function saveWatchlist(symbols, userId) {
  const uid = userId ?? await getDefaultUserId();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM watchlist WHERE user_id = $1', [uid]);
    for (const sym of symbols) {
      await client.query(
        'INSERT INTO watchlist (user_id, symbol) VALUES ($1, $2) ON CONFLICT (user_id, symbol) DO NOTHING',
        [uid, sym]
      );
    }
    await client.query('COMMIT');
  } catch(e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

// Portfolio (stored as single JSON blob per user)
async function getPortfolio(userId) {
  const uid = userId ?? await getDefaultUserId();
  const res = await pool.query('SELECT data FROM portfolio WHERE user_id = $1', [uid]);
  return res.rows[0]?.data || { open: [], closed: [] };
}

async function savePortfolio(data, userId) {
  const uid = userId ?? await getDefaultUserId();
  await pool.query(`
    INSERT INTO portfolio (user_id, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (user_id) DO UPDATE SET data = $2, updated_at = NOW()
  `, [uid, JSON.stringify(data)]);
}

// Practice (stored as single JSON blob per user)
async function getPractice(userId) {
  const uid = userId ?? await getDefaultUserId();
  const res = await pool.query('SELECT data FROM practice WHERE user_id = $1', [uid]);
  return res.rows[0]?.data || [];
}

async function savePractice(accounts, userId) {
  const uid = userId ?? await getDefaultUserId();
  await pool.query(`
    INSERT INTO practice (user_id, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (user_id) DO UPDATE SET data = $2, updated_at = NOW()
  `, [uid, JSON.stringify(accounts)]);
}

// Users
async function getUserByUsername(username) {
  const res = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  return res.rows[0] || null;
}

async function getUserById(id) {
  const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return res.rows[0] || null;
}

async function getUsers() {
  const res = await pool.query(
    'SELECT id, username, display_name, email, role, created_at, last_active FROM users ORDER BY created_at'
  );
  return res.rows;
}

async function createUser({ username, passwordHash, displayName, email, role = 'member' }) {
  const res = await pool.query(
    `INSERT INTO users (username, password_hash, display_name, email, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, username, display_name, email, role, created_at`,
    [username, passwordHash, displayName || null, email || null, role]
  );
  return res.rows[0];
}

async function deleteUser(id) {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
}

async function updateUserPassword(id, passwordHash) {
  await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
}

async function touchLastActive(id) {
  await pool.query('UPDATE users SET last_active = NOW() WHERE id = $1', [id]);
}

// Signals
async function getSignals() {
  const res = await pool.query('SELECT symbol, data, volume_signal, combined_signal, analyst_accuracy FROM signals');
  const out = {};
  res.rows.forEach(r => {
    out[r.symbol] = {
      ...r.data,
      volumeSignal: r.volume_signal,
      combinedSignal: r.combined_signal,
      analystAccuracy: r.analyst_accuracy,
    };
  });
  return out;
}

async function getSignal(symbol) {
  const res = await pool.query(
    'SELECT symbol, data, volume_signal, combined_signal, analyst_accuracy FROM signals WHERE symbol = $1',
    [symbol]
  );
  const r = res.rows[0];
  if (!r) return null;
  return {
    ...r.data,
    volumeSignal: r.volume_signal,
    combinedSignal: r.combined_signal,
    analystAccuracy: r.analyst_accuracy,
  };
}

// `extra` carries the Analysis View metrics that live in their own columns
// rather than inside the `data` JSONB blob:
//   volumeSignal    — TEXT, e.g. 'Confirmed move' | 'Selling pressure' | ...
//   combinedSignal  — TEXT, e.g. 'Strong Entry' | 'Wait for Volume' | 'Strong Exit'
//   analystAccuracy — array of { grade_type, price_at_rating, current_price, correct }
async function saveSignal(symbol, data, extra = {}) {
  const { volumeSignal = null, combinedSignal = null, analystAccuracy = null } = extra;
  await pool.query(`
    INSERT INTO signals (symbol, data, volume_signal, combined_signal, analyst_accuracy, updated_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    ON CONFLICT (symbol) DO UPDATE SET
      data = $2, volume_signal = $3, combined_signal = $4, analyst_accuracy = $5, updated_at = NOW()
  `, [symbol, JSON.stringify(data), volumeSignal, combinedSignal, analystAccuracy ? JSON.stringify(analystAccuracy) : null]);
}

// Signal log
async function getSignalLog(limit = 200) {
  const res = await pool.query(
    'SELECT * FROM signal_log ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return res.rows.map(r => ({
    id:        r.id,
    ts:        r.created_at,
    sym:       r.symbol,
    newSignal: r.new_signal,
    oldSignal: r.old_signal,
    reason:    r.reason,
    source:    r.source,
    price:     r.price,
  }));
}

async function addSignalLog(sym, newSignal, oldSignal, reason, price) {
  await pool.query(
    'INSERT INTO signal_log (symbol, new_signal, old_signal, reason, price) VALUES ($1, $2, $3, $4, $5)',
    [sym, newSignal, oldSignal, reason, price]
  );
  // Keep only last 500 entries
  await pool.query(`
    DELETE FROM signal_log WHERE id NOT IN (
      SELECT id FROM signal_log ORDER BY created_at DESC LIMIT 500
    )
  `);
}

// Signal events — permanent time-series log of key entry/exit signals,
// recorded on every cron refresh (not just on change). See signal_log for
// the change-only history this complements.
async function addSignalEvent(symbol, eventType, signal, volumeSignal, price) {
  await pool.query(
    'INSERT INTO signal_events (symbol, event_type, signal, volume_signal, price) VALUES ($1, $2, $3, $4, $5)',
    [symbol, eventType, signal, volumeSignal, price]
  );
}

async function getSignalEvents(limit = 100, offset = 0, symbol = null) {
  const params = symbol ? [symbol, limit, offset] : [limit, offset];
  const where  = symbol ? 'WHERE symbol = $1' : '';
  const res = await pool.query(
    `SELECT * FROM signal_events ${where} ORDER BY created_at DESC LIMIT $${symbol ? 2 : 1} OFFSET $${symbol ? 3 : 2}`,
    params
  );
  return res.rows.map(r => ({
    id:           r.id,
    symbol:       r.symbol,
    eventType:    r.event_type,
    signal:       r.signal,
    volumeSignal: r.volume_signal,
    price:        r.price != null ? parseFloat(r.price) : null,
    createdAt:    r.created_at,
  }));
}

async function getSignalEventsCount(symbol = null) {
  const res = symbol
    ? await pool.query('SELECT COUNT(*) FROM signal_events WHERE symbol = $1', [symbol])
    : await pool.query('SELECT COUNT(*) FROM signal_events');
  return parseInt(res.rows[0].count, 10);
}

// Screener
async function getScreener(days = 7) {
  // `days` is validated to a small allowlist by the caller before it reaches the
  // interpolated interval. Cap rows at 10000 as a safety net against pathological windows.
  const res = await pool.query(
    `SELECT data, upside_data FROM screener
     WHERE published_at >= NOW() - INTERVAL '${parseInt(days, 10)} days'
     ORDER BY published_at DESC
     LIMIT 10000`
  );
  return res.rows.map(r => ({ ...r.data, upsideData: r.upside_data }));
}

async function saveScreenerEntry(entry) {
  await pool.query(`
    INSERT INTO screener (news_url, symbol, data, published_at)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (news_url) DO NOTHING
  `, [entry.newsURL, entry.symbol, JSON.stringify(entry), entry.publishedDate]);
  // Prune entries older than 90 days
  await pool.query(`DELETE FROM screener WHERE published_at < NOW() - INTERVAL '90 days'`);
}

async function updateScreenerUpside(symbol, upsideData) {
  await pool.query(
    'UPDATE screener SET upside_data = $1 WHERE symbol = $2',
    [JSON.stringify(upsideData), symbol]
  );
}

// Quotes cache
async function getCachedQuote(symbol) {
  const res = await pool.query('SELECT data, updated_at FROM quotes_cache WHERE symbol = $1', [symbol]);
  return res.rows[0] ? { ...res.rows[0].data, cachedAt: res.rows[0].updated_at } : null;
}

async function setCachedQuote(symbol, data) {
  // Skip when there's nothing to store — JSON.stringify(undefined) is undefined,
  // which pg sends as SQL NULL and violates the data NOT NULL constraint.
  if (data == null) return;
  await pool.query(`
    INSERT INTO quotes_cache (symbol, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (symbol) DO UPDATE SET data = $2, updated_at = NOW()
  `, [symbol, JSON.stringify(data)]);
}

// Grades cache
async function getCachedGrades(symbol) {
  const res = await pool.query('SELECT data, updated_at FROM grades_cache WHERE symbol = $1', [symbol]);
  return res.rows[0] ? { data: res.rows[0].data, cachedAt: res.rows[0].updated_at } : null;
}

async function setCachedGrades(symbol, data) {
  // Skip when there's nothing to store (see setCachedQuote) — avoids a NULL data insert.
  if (data == null) return;
  await pool.query(`
    INSERT INTO grades_cache (symbol, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (symbol) DO UPDATE SET data = $2, updated_at = NOW()
  `, [symbol, JSON.stringify(data)]);
}

// Target cache
async function getCachedTarget(symbol) {
  const res = await pool.query('SELECT data, updated_at FROM target_cache WHERE symbol = $1', [symbol]);
  return res.rows[0] ? { data: res.rows[0].data, cachedAt: res.rows[0].updated_at } : null;
}

async function setCachedTarget(symbol, data) {
  // Skip when there's nothing to store (see setCachedQuote) — avoids a NULL data insert.
  if (data == null) return;
  await pool.query(`
    INSERT INTO target_cache (symbol, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (symbol) DO UPDATE SET data = $2, updated_at = NOW()
  `, [symbol, JSON.stringify(data)]);
}

// Price history
// Date is cast to text via TO_CHAR — otherwise `pg` parses the DATE column into
// a JS Date object, which JSON.stringify then renders as a full ISO timestamp
// ("2023-08-02T00:00:00.000Z") instead of the plain "YYYY-MM-DD" callers expect
async function getHistory(symbol, fromDate) {
  const res = await pool.query(
    `SELECT symbol, TO_CHAR(date, 'YYYY-MM-DD') AS date, open, high, low, close, volume
     FROM price_history WHERE symbol = $1 AND date >= $2 ORDER BY date ASC`,
    [symbol, fromDate]
  );
  return res.rows;
}

async function upsertHistory(symbol, rows) {
  if (!rows || !rows.length) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const row of rows) {
      await client.query(`
        INSERT INTO price_history (symbol, date, open, high, low, close, volume, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        ON CONFLICT (symbol, date) DO UPDATE SET
          open = $3, high = $4, low = $5, close = $6, volume = $7, updated_at = NOW()
      `, [symbol, row.date, row.open, row.high, row.low, row.close, row.volume]);
    }
    await client.query('COMMIT');
  } catch(e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

// Target history — one row per (symbol, date), written once/day by cron so
// the chart page can draw how the analyst target corridor moved over time.
async function upsertTargetHistory(symbol, data) {
  const { targetHigh = null, targetLow = null, targetConsensus = null, targetMedian = null } = data || {};
  await pool.query(`
    INSERT INTO target_history (symbol, date, target_high, target_low, target_consensus, target_median)
    VALUES ($1, CURRENT_DATE, $2, $3, $4, $5)
    ON CONFLICT (symbol, date) DO UPDATE SET
      target_high = $2, target_low = $3, target_consensus = $4, target_median = $5
  `, [symbol, targetHigh, targetLow, targetConsensus, targetMedian]);
}

// Date is cast to text via TO_CHAR — see getHistory() above for why.
async function getTargetHistory(symbol, fromDate) {
  const res = await pool.query(
    `SELECT symbol, TO_CHAR(date, 'YYYY-MM-DD') AS date,
            target_high, target_low, target_consensus, target_median
     FROM target_history WHERE symbol = $1 AND date >= $2 ORDER BY date ASC`,
    [symbol, fromDate]
  );
  return res.rows.map(r => ({
    date:            r.date,
    targetHigh:      r.target_high      != null ? parseFloat(r.target_high)      : null,
    targetLow:       r.target_low       != null ? parseFloat(r.target_low)       : null,
    targetConsensus: r.target_consensus != null ? parseFloat(r.target_consensus) : null,
    targetMedian:    r.target_median    != null ? parseFloat(r.target_median)    : null,
  }));
}

// Earnings cache
async function getCachedEarnings(symbol) {
  const res = await pool.query('SELECT data, updated_at FROM earnings_cache WHERE symbol = $1', [symbol]);
  return res.rows[0] ? { data: res.rows[0].data, cachedAt: res.rows[0].updated_at } : null;
}

async function setCachedEarnings(symbol, data) {
  // Skip when there's nothing to store (see setCachedQuote) — avoids a NULL data insert.
  if (data == null) return;
  await pool.query(`
    INSERT INTO earnings_cache (symbol, data, updated_at) VALUES ($1, $2, NOW())
    ON CONFLICT (symbol) DO UPDATE SET data = $2, updated_at = NOW()
  `, [symbol, JSON.stringify(data)]);
}

module.exports = {
  pool,
  initSchema,
  getWatchlist, saveWatchlist,
  getPortfolio, savePortfolio,
  getPractice,  savePractice,
  getUserByUsername, getUserById, getUsers,
  createUser, deleteUser, updateUserPassword, touchLastActive,
  getSignals,   saveSignal, getSignal,
  getSignalLog, addSignalLog,
  addSignalEvent, getSignalEvents, getSignalEventsCount,
  getScreener,  saveScreenerEntry, updateScreenerUpside,
  getCachedQuote,  setCachedQuote,
  getCachedGrades, setCachedGrades,
  getCachedTarget, setCachedTarget,
  getHistory, upsertHistory,
  upsertTargetHistory, getTargetHistory,
  getCachedEarnings, setCachedEarnings,
};