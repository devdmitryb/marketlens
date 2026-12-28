// Cached, throttled, resumable FMP client. Same base URL and 429 retry as server/fmp.js,
// but the API key is never written to logs, errors or cache files.
const fs = require('fs');
const path = require('path');
const { MIN_CALL_INTERVAL_MS } = require('./config');

const BASE = 'https://financialmodelingprep.com/stable';
const CACHE = path.join(__dirname, 'cache');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let key = null;
let lastCall = 0;
const stats = { network: 0, cached: 0 };

function loadKey() {
  if (key) return key;
  let value = process.env.FMP_API_KEY;
  if (!value) {
    const env = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
    const m = env.match(/^FMP_API_KEY=(.*)$/m);
    if (m) value = m[1].trim().replace(/^["']|["']$/g, '');
  }
  if (!value) throw new Error('FMP_API_KEY not found in .env');
  key = value;
  return key;
}

function redact(text) {
  let s = String(text).replace(/apikey=[^&\s"']*/gi, 'apikey=***');
  if (key) s = s.split(key).join('***');
  return s;
}

async function request(endpoint) {
  const url = `${BASE}${endpoint}${endpoint.includes('?') ? '&' : '?'}apikey=${loadKey()}`;
  const waits = [5000, 15000, 45000];
  for (let attempt = 0; ; attempt++) {
    const wait = lastCall + MIN_CALL_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    let res, text;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      text = await res.text();
    } catch (e) {
      if (attempt < waits.length) { await sleep(waits[attempt]); continue; }
      throw new Error(`Network error on ${endpoint}: ${redact(e.message)}`);
    }
    stats.network++;
    if ((res.status === 429 || res.status >= 500) && attempt < waits.length) {
      console.warn(`[fmp] HTTP ${res.status}, waiting ${waits[attempt] / 1000}s`);
      await sleep(waits[attempt]);
      continue;
    }
    if (res.status === 402) {
      throw new Error(`STOP: our FMP plan does not include ${endpoint}: ${redact(text).slice(0, 200)}`);
    }
    if (!res.ok) throw new Error(`FMP HTTP ${res.status} on ${endpoint}: ${redact(text).slice(0, 200)}`);
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error(`Unexpected response on ${endpoint}: ${redact(text).slice(0, 200)}`);
    return data;
  }
}

// cacheName is a relative path without extension, e.g. "prices/AAPL".
async function get(endpoint, cacheName) {
  const file = path.join(CACHE, cacheName + '.json');
  if (fs.existsSync(file)) { stats.cached++; return JSON.parse(fs.readFileSync(file, 'utf8')); }
  const data = await request(endpoint);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(data));
  fs.renameSync(file + '.tmp', file);
  return data;
}

module.exports = { get, redact, stats };
