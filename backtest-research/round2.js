// Round 2: eleven fixed variants, pass criteria, and a holdout sample for any that pass.
const path = require('path');
const fmp = require('./fmp');
const C = require('./config');
const E = require('./engine');
const S = require('./stats');
const { load } = require('./data');
const { addExtras } = require('./extras');
const { lookAheadCheck } = require('./check');
const { VARIANTS, trend, marketOffDates, marketClip } = require('./variants');
const { writeReport } = require('./report2');

const CUTOFFS = ['2020-06-30', '2022-03-15', '2024-09-30'];
const PERIODS = {
  all: ['2019-01-01', '9999-12-31'],
  early: ['2019-01-01', '2023-12-31'],
  late: ['2024-01-01', '9999-12-31'],
};
const inPeriod = key => t => t.entryDate >= PERIODS[key][0] && t.entryDate <= PERIODS[key][1];

// Portfolio return per year inside a period, from the yearly equity figures.
function periodReturn(spy, port, key) {
  const [from, to] = PERIODS[key];
  const dates = spy.dates.filter(d => d >= from && d <= to);
  let equity = 1;
  for (const [year, y] of Object.entries(port.years)) {
    if (year >= from.slice(0, 4) && year <= to.slice(0, 4)) equity *= y.equity;
  }
  const span = (Date.parse(dates[dates.length - 1]) - Date.parse(dates[0])) / 864e5 / 365.25;
  return Math.pow(equity, 1 / span) - 1;
}

// The figures kept for one set of trades (the strategy itself or one random run).
function measure(spy, trades) {
  const port = E.portfolio(spy, trades);
  const out = { n: trades.length, maxDD: port.maxDD };
  for (const key of Object.keys(PERIODS)) {
    const s = S.summarize(trades.filter(inPeriod(key)));
    out[key] = { mean: s.mean, excess: s.excess, cagr: periodReturn(spy, port, key) };
  }
  return { out, port };
}

function evaluate(spy, spyFigures, variant, trades, pool, seedBase) {
  const { out, port } = measure(spy, trades);
  const result = { id: variant.id, name: variant.name, stop: false, trades, port, figures: out, controlled: !variant.noControl };
  result.a = trades.length > 0 && out.early.cagr > spyFigures.early && out.late.cagr > spyFigures.late;
  result.b = trades.length > 0 && out.maxDD >= spyFigures.maxDD - 0.10;
  if (variant.noControl) {
    result.pass = result.a && result.b;
    return result;
  }
  const clip = variant.marketFilter ? marketClip(marketOffDates(spy)) : undefined;
  result.runs = [];
  result.dropped = 0;
  for (let seed = 0; seed < C.RANDOM_SEEDS; seed++) {
    const x = E.randomRun(spy, pool, trades, false, seedBase + variant.id * 1000 + seed + 1, clip);
    result.runs.push(measure(spy, x.trades).out);
    result.dropped += x.dropped;
  }
  const beaten = pick => {
    const mine = pick(out), values = result.runs.map(pick).filter(v => v !== null);
    return mine === null || !values.length ? null : values.filter(v => mine > v).length / values.length;
  };
  result.beatsExcess = beaten(f => f.all.excess);
  result.beatsReturn = beaten(f => f.all.cagr);
  result.c = result.beatsExcess >= 0.95 && result.beatsReturn >= 0.95;
  result.pass = result.a && result.b && result.c;
  return result;
}

async function study(label, variants, seed, exclude) {
  console.log(`${label}: loading ${C.SAMPLE_SIZE} symbols (seed ${seed})`);
  const { spy, stocks, universe, walked } = await load(false, { seed, exclude });
  const ids = new Set(variants.map(v => v.id));
  await addExtras(stocks, { wantIncome: ids.has(6), wantInsiders: ids.has(10) });
  console.log(`${label}: ${universe.active} active, ${universe.delisted} delisted, ${universe.noData.length} without data, ` +
    `${universe.reused.length} excluded. ${fmp.stats.network} calls, ${fmp.stats.cached} from cache.`);

  const spyPort = E.spyPortfolio(spy);
  const spyFigures = {
    maxDD: spyPort.maxDD, port: spyPort,
    all: periodReturn(spy, spyPort, 'all'), early: periodReturn(spy, spyPort, 'early'), late: periodReturn(spy, spyPort, 'late'),
  };
  const pools = new Map();
  const poolFor = floor => {
    if (!pools.has(floor)) pools.set(floor, E.controlPool(spy, stocks, floor));
    return pools.get(floor);
  };
  const results = [];
  for (const v of variants) {
    console.log(`${label}: variant ${v.id} ${v.name}`);
    const trades = v.run(spy, stocks);
    results.push(evaluate(spy, spyFigures, v, trades, v.noControl ? null : poolFor(v.floor || 0), seed + 100000));
  }

  console.log(`${label}: look-ahead test`);
  const check = lookAheadCheck(spy, stocks, results, CUTOFFS, (spyCut, cut) => variants.map(v => v.run(spyCut, cut)));
  return { spy, stocks, universe, walked, results, spyFigures, check };
}

// The shared trend function with no options must give exactly round 1's TREND.
function sameAsRoundOne(spy, stocks) {
  const key = list => JSON.stringify(list.map(t => [t.symbol, t.entryDate, t.exitDate, t.entryPrice, t.exitPrice]));
  const before = E.runStrategy(spy, stocks, 'TREND', false, E.trendRanks(spy, stocks));
  return { same: key(before) === key(trend(spy, stocks)), trades: before.length };
}

async function run() {
  const first = await study('Sample 1', VARIANTS, C.SEED, new Set());
  const baseline = sameAsRoundOne(first.spy, first.stocks);
  if (!baseline.same) throw new Error('STOP: the round-2 trend code does not reproduce round-1 TREND');

  const passed = first.results.filter(r => r.pass).map(r => r.id);
  console.log(passed.length ? `Passed: variants ${passed.join(', ')}` : 'No variant passed; no holdout.');
  const holdout = passed.length
    ? await study('Holdout', VARIANTS.filter(v => passed.includes(v.id)), C.HOLDOUT_SEED, first.walked) : null;
  if (holdout && holdout.stocks.some(s => first.walked.has(s.symbol))) throw new Error('STOP: holdout overlaps the first sample');

  const dir = path.join(__dirname, 'results');
  writeReport(dir, { first, holdout, baseline, variants: VARIANTS });
  const checks = [...first.check, ...(holdout ? holdout.check : [])];
  console.log(`Look-ahead test: ${checks.every(c => c.same) ? 'all identical' : 'MISMATCH, see report-round2.md'}`);
  console.log(`Wrote ${path.relative(process.cwd(), dir) || '.'}/report-round2.md`);
}

function main(args) {
  if (args.length) {
    console.error('Usage: node backtest-research/run.js --round2');
    process.exit(1);
  }
  run().catch(e => {
    console.error(fmp.redact(e.stack || e.message));
    process.exit(1);
  });
}

module.exports = { main, study };
