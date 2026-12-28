// Universe construction, download and cleaning.
const fmp = require('./fmp');
const C = require('./config');
const { rng, daysBetween } = require('./util');

const fileName = sym => sym.replace(/[^A-Za-z0-9-]/g, '_');

// Preferreds, warrants, units, rights, funds and notes, judged by ticker shape and name.
function isJunk(row, symbols) {
  const s = row.symbol, name = row.companyName || '';
  if (/\./.test(s)) return true;
  if (/-(P[A-Z]?|WS[A-Z]?|WT|W|U|UN|R|RT)$/.test(s)) return true;
  if (/^[A-Z]{5}$/.test(s)) {                     // NASDAQ fifth-letter codes
    if (/[WRUPYF]$/.test(s)) return true;
    if (/[ONMLZ]$/.test(s) && s !== 'GOOGL' && symbols.has(s.slice(0, 4))) return true;
  }
  return /\bwarrants?\b|\bpreferred\b|\bunits\b|\brights\b|depositary|notes due|\d%|\bfund\b|\betf\b|\betn\b/i.test(name);
}

async function candidates() {
  const rows = [];
  for (const ex of ['NYSE', 'NASDAQ']) {
    rows.push(...await fmp.get(`/company-screener?exchange=${ex}&isEtf=false&isFund=false&limit=10000`, `lists/screener-${ex}`));
  }
  if (!rows.length) throw new Error('STOP: company screener returned no rows');
  const bySymbol = new Map(rows.map(r => [r.symbol, r]));
  const symbols = new Set(bySymbol.keys());
  const clean = [...bySymbol.values()]
    .filter(r => (r.country === 'US' || !r.country) && !isJunk(r, symbols))
    .sort((a, b) => a.symbol < b.symbol ? -1 : 1);
  return { total: bySymbol.size, clean };
}

function shuffled(list, seed) {
  const r = rng(seed), a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Turns raw API rows into ascending parallel arrays with indicators and eligibility.
// `adj` = split-adjusted bars (signals and returns); `raw` = as-traded bars (liquidity and $1 filter).
function buildStock(symbol, adj, raw, today) {
  const bars = adj
    .filter(b => b.date >= C.DATA_FROM && b.date < today && b.open > 0 && b.close > 0 && b.high > 0 && b.low > 0)
    .sort((a, b) => a.date < b.date ? -1 : 1)
    .filter((b, i, a) => !i || b.date !== a[i - 1].date);
  const rawByDate = new Map(raw.map(b => [b.date, b]));
  const s = {
    symbol, dates: bars.map(b => b.date),
    o: bars.map(b => b.open), h: bars.map(b => b.high), l: bars.map(b => b.low),
    c: bars.map(b => b.close), v: bars.map(b => b.volume || 0),
    sma50: [], sma200: [], adv30: [], rawClose: [], eligible: [],
    idx: new Map(),
  };
  let sum50 = 0, sum200 = 0;
  const dollar = [];
  for (let i = 0; i < bars.length; i++) {
    s.idx.set(s.dates[i], i);
    sum50 += s.c[i]; if (i >= 50) sum50 -= s.c[i - 50];
    sum200 += s.c[i]; if (i >= 200) sum200 -= s.c[i - 200];
    s.sma50[i] = i >= 49 ? sum50 / 50 : null;
    s.sma200[i] = i >= 199 ? sum200 / 200 : null;
    const r = rawByDate.get(s.dates[i]);
    const close = r ? (r.adjClose ?? r.close) : null; // the non-split endpoint names raw fields adj*
    s.rawClose[i] = close;
    dollar[i] = close ? close * (r.volume || 0) : null;
    let adv = null;
    if (i >= 29) {
      let t = 0, ok = true;
      for (let k = i - 29; k <= i; k++) { if (dollar[k] === null) { ok = false; break; } t += dollar[k]; }
      if (ok) adv = t / 30;
    }
    s.adv30[i] = adv;
    s.eligible[i] = adv !== null && adv > C.MIN_DOLLAR_VOLUME && close > C.MIN_PRICE;
  }
  return s;
}

// True if prices have a halt or an overnight jump within 10 days of `date`.
function breaksNear(s, date) {
  return s.dates.some((d, i) => i && Math.abs(daysBetween(date, d)) <= 10 &&
    (daysBetween(s.dates[i - 1], d) > 9 || s.o[i] / s.c[i - 1] > 2 || s.o[i] / s.c[i - 1] < 0.5));
}

// Ticker changes away from this symbol after which its prices carry on.
function renamedAway(s, changes) {
  const last = s.dates[s.dates.length - 1];
  return changes.filter(ch => ch.oldSymbol === s.symbol && ch.date > s.dates[0] && daysBetween(ch.date, last) > C.MAX_GAP_DAYS);
}

// Returns a reason string if the price history looks like two different companies.
// A ticker change alone is not enough: it needs a price gap or jump, or a listed reverse merger.
function reusedReason(s, profile, changes) {
  if (C.REVERSE_MERGERS[s.symbol]) return `reverse merger: ${C.REVERSE_MERGERS[s.symbol]}`;
  for (let i = 1; i < s.dates.length; i++) {
    const gap = daysBetween(s.dates[i - 1], s.dates[i]);
    if (gap > C.MAX_GAP_DAYS) return `no prices from ${s.dates[i - 1]} to ${s.dates[i]}`;
    const jump = s.o[i] / s.c[i - 1];
    if (gap > 9 && (jump > 2 || jump < 0.5)) return `${jump.toFixed(1)}x price jump across a halt ending ${s.dates[i]}`;
  }
  for (const ch of renamedAway(s, changes)) {
    if (breaksNear(s, ch.date)) return `ticker was renamed to ${ch.newSymbol} on ${ch.date}, with a price gap or jump there`;
  }
  const ipo = profile?.ipoDate;
  if (ipo && daysBetween(s.dates[0], ipo) > C.MAX_GAP_DAYS) {
    const changed = changes.some(ch => ch.newSymbol === s.symbol && Math.abs(daysBetween(ch.date, ipo)) <= 30);
    if (changed && breaksNear(s, ipo)) return `ticker change near IPO date ${ipo}, with a price gap or jump there`;
  }
  return null;
}

function bigJumps(s) {
  const out = [];
  for (let i = 1; i < s.dates.length; i++) {
    const jump = s.o[i] / s.c[i - 1];
    if (jump > 5 || jump < 0.2) out.push(`${s.symbol} ${s.dates[i]} ${jump.toFixed(2)}x`);
  }
  return out;
}

async function load(dryRun, { seed = C.SEED, exclude = new Set() } = {}) {
  const walked = new Set();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const { total, clean } = await candidates();
  const changes = await fmp.get('/symbol-change?limit=10000', 'lists/symbol-change');
  const prices = sym => fmp.get(`/historical-price-eod/full?symbol=${encodeURIComponent(sym)}&from=${C.DATA_FROM}`, `prices/${fileName(sym)}`);
  const rawPrices = sym => fmp.get(`/historical-price-eod/non-split-adjusted?symbol=${encodeURIComponent(sym)}&from=${C.DATA_FROM}`, `raw/${fileName(sym)}`);

  const spy = buildStock('SPY', await prices('SPY'), await rawPrices('SPY'), today);
  if (spy.dates.length < 1500 || spy.dates[0] > '2018-01-05') throw new Error('STOP: SPY history does not reach back to 2018');
  const recentFrom = spy.dates[spy.dates.length - 1 - C.ACTIVE_WITHIN_SESSIONS];
  const renamed = new Map(changes.map(c => [c.oldSymbol, c.newSymbol]));

  const u = {
    listed: total, cleaned: clean.length, sampled: 0, active: 0, delisted: 0, renamedDelisted: 0,
    notCommon: [], noData: [], noRaw: [], reused: [], renamedInto: [], mixed: [], jumps: [], noProfile: 0, noGrades: 0, noEarnings: 0,
    delistedWithGrades: 0, delistedWithEarnings: 0,
  };
  const stocks = [];
  const want = dryRun ? C.DRY_ACTIVE + C.DRY_DELISTED : C.SAMPLE_SIZE;
  if (!dryRun) {
    console.log(`Estimated calls for the full download: about ${5 * C.SAMPLE_SIZE + 150} ` +
      `(${C.SAMPLE_SIZE} symbols x 5 endpoints), about ${Math.ceil((5 * C.SAMPLE_SIZE + 150) * C.MIN_CALL_INTERVAL_MS / 60000)} minutes. Cached calls are skipped.`);
  }
  let dryActive = 0, dryDelisted = 0;

  for (const row of shuffled(clean, seed)) {
    if (exclude.has(row.symbol)) continue;
    if (dryRun ? dryActive + dryDelisted >= want : u.sampled >= want) break;
    const sym = row.symbol, f = fileName(sym), q = encodeURIComponent(sym);
    walked.add(sym);
    const profile = (await fmp.get(`/profile?symbol=${q}`, `profile/${f}`))[0] || null;
    if (profile && (profile.isAdr || profile.isEtf || profile.isFund || (profile.country && profile.country !== 'US'))) {
      u.notCommon.push(sym);
      continue;
    }
    const s = buildStock(sym, await prices(sym), await rawPrices(sym), today);
    if (!s.dates.length) { u.sampled++; u.noData.push(sym); continue; }
    const delisted = s.dates[s.dates.length - 1] < recentFrom;
    const reason = reusedReason(s, profile, changes);
    if (dryRun) {
      const eligibleDays = s.eligible.filter(Boolean).length;
      if (reason) { u.reused.push({ symbol: sym, reason }); continue; }
      if (eligibleDays < C.DRY_MIN_ELIGIBLE_DAYS) continue;
      if (delisted ? dryDelisted >= C.DRY_DELISTED : dryActive >= C.DRY_ACTIVE) continue;
      if (delisted) dryDelisted++; else dryActive++;
    }
    u.sampled++;
    if (reason && !dryRun) { u.reused.push({ symbol: sym, reason }); continue; }
    s.delisted = delisted;
    s.input = { adj: await prices(sym), raw: await rawPrices(sym), today }; // for the look-ahead test
    s.industry = profile?.industry || row.industry || null;
    s.sector = profile?.sector || row.sector || null;
    s.grades = (await fmp.get(`/grades?symbol=${q}`, `grades/${f}`)).filter(g => g.date < today);
    s.earnings = (await fmp.get(`/earnings?symbol=${q}`, `earnings/${f}`)).filter(e => e.date < today);
    if (!profile) u.noProfile++;
    if (!s.grades.some(g => g.date >= C.DATA_FROM)) u.noGrades++;
    if (!s.earnings.some(e => e.date >= C.DATA_FROM && e.epsActual != null)) u.noEarnings++;
    if (delisted) {
      u.delisted++;
      if (renamed.has(sym)) u.renamedDelisted++;
      if (s.grades.some(g => g.date >= C.DATA_FROM)) u.delistedWithGrades++;
      if (s.earnings.some(e => e.date >= C.DATA_FROM && e.epsActual != null)) u.delistedWithEarnings++;
    } else u.active++;
    u.jumps.push(...bigJumps(s));
    const into = changes.filter(ch => ch.newSymbol === sym && ch.date > s.dates[0]);
    u.renamedInto.push(...into.map(ch => `${ch.oldSymbol} to ${sym} on ${ch.date}`));
    const away = renamedAway(s, changes);
    u.renamedInto.push(...away.map(ch => `${sym} to ${ch.newSymbol} on ${ch.date} (prices stay under ${sym})`));
    if (into.length || away.length) u.mixed.push(sym);
    if (s.rawClose.every(x => x == null)) u.noRaw.push(sym);
    stocks.push(s);
    if (stocks.length % 25 === 0) console.log(`  ${stocks.length} symbols loaded (${fmp.stats.network} calls, ${fmp.stats.cached} from cache)`);
  }
  stocks.sort((a, b) => a.symbol < b.symbol ? -1 : 1);
  spy.input = { adj: await prices('SPY'), raw: await rawPrices('SPY'), today };
  return { spy, stocks, universe: u, walked };
}

module.exports = { load, buildStock };
