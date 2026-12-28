// FMP API client — all FMP calls go through here
const { redact } = require('./redact');

const BASE = 'https://financialmodelingprep.com/stable';

async function fmpFetch(path, retries = 1) {
  const key = process.env.FMP_API_KEY;
  if (!key) throw new Error('FMP_API_KEY not set');
  const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}apikey=${key}`;
  // Errors from here reach logs and API responses, so none may carry the key.
  const fail = what => new Error(redact(`FMP error: ${what} on ${path}`));
  let res;
  try {
    res = await fetch(url);
  } catch (e) {
    throw fail(`network failure (${e.message})`);
  }
  if (res.status === 429 && retries > 0) {
    // Longer backoff + a single retry so a rate-limited burst backs off instead of
    // amplifying itself (was 2 retries at 2s, which piled more calls onto the flood)
    console.warn(`[fmp] Rate limited, retrying in 5s... (${retries} left)`);
    await new Promise(r => setTimeout(r, 5000));
    return fmpFetch(path, retries - 1);
  }
  if (!res.ok) throw fail(res.status);
  try {
    return await res.json();
  } catch (e) {
    throw fail(`unreadable response (${e.message})`);
  }
}

// Quote for a single symbol
async function getQuote(sym) {
  const data = await fmpFetch(`/quote?symbol=${sym}`);
  return Array.isArray(data) ? data[0] : null;
}

// Analyst grades (last 90 days)
async function getGrades(sym) {
  const data = await fmpFetch(`/grades?symbol=${sym}`);
  return Array.isArray(data) ? data : [];
}

// Price target consensus
async function getTarget(sym) {
  const data = await fmpFetch(`/price-target-consensus?symbol=${sym}`);
  return Array.isArray(data) ? data[0] : null;
}

// Historical prices
async function getHistory(sym, fromDate) {
  const data = await fmpFetch(`/historical-price-eod/full?symbol=${sym}&from=${fromDate}`);
  const arr  = data?.historical || (Array.isArray(data) ? data : []);
  return arr;
}

// Latest analyst news feed
async function getGradesLatestNews(limit = 100) {
  const data = await fmpFetch(`/grades-latest-news?limit=${limit}`);
  return Array.isArray(data) ? data : [];
}

// Earnings calendar
async function getEarnings(sym) {
  const data = await fmpFetch(`/earnings?symbol=${sym}`);
  return Array.isArray(data) ? data : [];
}

// Ratings snapshot
async function getRatingsSnapshot(sym) {
  const data = await fmpFetch(`/ratings-snapshot?symbol=${sym}`);
  return Array.isArray(data) ? data[0] : null;
}

// Symbol/name search for the header autocomplete.
// NOTE: /stable/search 404s on our FMP plan. Use the dedicated symbol-prefix and
// company-name endpoints instead, and merge them so typing a ticker ("TSL") or a
// company name ("tesla") both return results. Symbol matches are listed first.
// Tolerant of either endpoint being unavailable (Promise.allSettled).
async function search(query, limit = 8) {
  const q = encodeURIComponent(query);
  const [bySymbol, byName] = await Promise.allSettled([
    fmpFetch(`/search-symbol?query=${q}&limit=${limit}`),
    fmpFetch(`/search-name?query=${q}&limit=${limit}`),
  ]);

  if (bySymbol.status === 'rejected' && byName.status === 'rejected') {
    console.warn(`[fmp] search failed on both endpoints for "${query}":`, bySymbol.reason?.message);
    return [];
  }

  const merged = [];
  const seen   = new Set();
  for (const settled of [bySymbol, byName]) {
    if (settled.status !== 'fulfilled' || !Array.isArray(settled.value)) continue;
    for (const r of settled.value) {
      if (!r || !r.symbol || seen.has(r.symbol)) continue;
      seen.add(r.symbol);
      merged.push(r);
      if (merged.length >= limit) return merged;
    }
  }
  return merged;
}

module.exports = { getQuote, getGrades, getTarget, getHistory, getGradesLatestNews, getEarnings, getRatingsSnapshot, search };