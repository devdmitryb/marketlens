const path = require('path');
const fmp = require('./fmp');
const C = require('./config');
const E = require('./engine');
const { load } = require('./data');
const { writeReport } = require('./report');
const { writeExamples } = require('./examples');
const { lookAheadCheck } = require('./check');

async function study(dryRun) {
  console.log(dryRun ? 'Dry run: 20 symbols' : `Full run: ${C.SAMPLE_SIZE} symbols`);
  const { spy, stocks, universe } = await load(dryRun);
  console.log(`Data ready: ${universe.active} active, ${universe.delisted} delisted, ${universe.noData.length} without data, ` +
    `${universe.reused.length} excluded as reused tickers. ${fmp.stats.network} calls, ${fmp.stats.cached} from cache.`);

  const ranks = E.trendRanks(spy, stocks);
  const results = [];
  for (const name of E.STRATEGIES) {
    for (const stop of [false, true]) results.push({ name, stop, trades: E.runStrategy(spy, stocks, name, stop, ranks) });
  }
  console.log('Running the random control...');
  const pool = E.controlPool(spy, stocks);
  const controls = results.map((r, k) => {
    const runs = [];
    let dropped = 0;
    for (let seed = 0; seed < C.RANDOM_SEEDS; seed++) {
      const x = E.randomRun(spy, pool, r.trades, r.stop, C.SEED + k * 1000 + seed + 1);
      // Keep only what the statistics need, to limit memory.
      runs.push(x.trades.map(t => ({ symbol: t.symbol, entryDate: t.entryDate, ret: t.ret, spyRet: t.spyRet, excess: t.excess })));
      dropped += x.dropped;
    }
    return { runs, dropped };
  });

  console.log('Running the look-ahead test...');
  const check = lookAheadCheck(spy, stocks, results, ['2020-06-30', '2022-03-15', '2024-09-30']);
  const dir = path.join(__dirname, 'results', dryRun ? 'dryrun' : '');
  writeReport(dir, { spy, universe, results, controls, check, dryRun });
  if (dryRun) {
    writeExamples(dir, results);
    console.log(`Dry run symbols: ${stocks.map(s => s.symbol + (s.delisted ? '*' : '')).join(' ')} (* = delisted)`);
  }
  console.log(`Look-ahead test: ${check.every(c => c.same) ? 'all identical' : 'MISMATCH, see report.md'}`);
  console.log(`Wrote ${path.relative(process.cwd(), dir)}/`);
}

function main(args) {
  const unknown = args.filter(a => a !== '--dry-run');
  if (unknown.length) {
    console.error(`Unknown argument: ${unknown.join(' ')}. Usage: node backtest-research/run.js [--dry-run]`);
    process.exit(1);
  }
  study(args.includes('--dry-run')).catch(e => {
    console.error(fmp.redact(e.stack || e.message));
    process.exit(1);
  });
}

module.exports = { main };
