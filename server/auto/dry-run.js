// Computes one day's signals and prints them. Reads the database if DATABASE_URL is set; writes nothing.
// Usage: npm run auto:dry-run [-- --date YYYY-MM-DD]
require('dotenv').config();
const calendar = require('./calendar');
const C = require('./config');
const { processDay } = require('./rules');
const { refresh, toStock } = require('./prices');
const { redact } = require('../redact');
const universe = require('./universe.json');

const pct = x => x === null || x === undefined ? '-' : `${(x * 100).toFixed(1)}%`;

async function main(args) {
  if (args.length && !(args.length === 2 && args[0] === '--date' && /^\d{4}-\d{2}-\d{2}$/.test(args[1]))) {
    throw new Error('Usage: npm run auto:dry-run [-- --date YYYY-MM-DD]');
  }
  const upTo = args[1] || calendar.lastCompleteSession(new Date());
  let cache = new Map(), positions = [];
  if (process.env.DATABASE_URL) {
    const store = require('./store');
    try {
      [cache, positions] = await Promise.all([store.loadPrices(), store.loadPositions()]);
    } catch (e) {
      console.log(`Database not readable (${redact(e.message)}); fetching everything from FMP.`);
    }
    await require('../db').pool.end();
  }
  const symbols = universe.symbols.map(x => x.symbol);
  console.log('Updating prices in memory (about 10 minutes with an empty cache)...');
  const errors = await refresh({ api: require('./api'), cache, symbols: ['SPY', ...symbols], upTo, log: console.log });
  if (!cache.get('SPY')?.length) throw new Error(`No SPY data: ${errors.get('SPY')}`);
  const spy = toStock('SPY', cache.get('SPY'));
  const day = spy.dates.filter(d => d <= upTo).pop();
  const stocks = new Map(symbols.filter(s => cache.get(s)?.length).map(s => [s, toStock(s, cache.get(s))]));
  const failed = new Set(symbols.filter(s => errors.has(s) && !stocks.get(s)?.idx.has(day)));
  const meta = new Map(universe.symbols.map(x => [x.symbol, x]));

  // check: true shows the monthly strategies on any day; start: '' ignores the start date.
  const fresh = processDay({ day, spy, stocks, positions, failed, meta, start: '', check: true });
  console.log(`\nSignals at the close of ${day} (entry at the next open). Nothing is written.`);
  console.log('Trend and Trend Top 20 are shown as if this were their monthly check.');
  if (day < C.START) console.log(`The job itself opens nothing before ${C.START}.`);
  for (const a of C.ACCOUNTS) {
    const own = fresh.filter(p => p.account === a.id);
    console.log(`\n${a.name}: ${own.length}`);
    for (const { symbol, shadows, record: r } of own) {
      console.log(`  ${symbol.padEnd(6)} rank ${String(r.rank ?? '-').padStart(3)}  momentum ${pct(r.momentum).padStart(8)}  ` +
        `vs 200d ${pct(r.aboveSma200).padStart(7)}  5d ${pct(r.change5d).padStart(7)}  ${r.sector || ''}${shadows ? `  (shadows ${shadows})` : ''}`);
    }
  }
  console.log(`\n${stocks.size} symbols with data, ${failed.size} failed.`);
}

main(process.argv.slice(2)).catch(e => {
  console.error(redact(e.message));
  process.exit(1);
});
