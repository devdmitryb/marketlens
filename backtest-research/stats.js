const { mean, quantile } = require('./util');

function summarize(trades) {
  const rets = trades.map(t => t.ret), matched = trades.filter(t => t.spyRet !== null);
  return {
    n: trades.length,
    win: trades.length ? trades.filter(t => t.ret > 0).length / trades.length : null,
    mean: mean(rets), median: quantile(rets, 0.5),
    spy: mean(matched.map(t => t.spyRet)), excess: mean(matched.map(t => t.excess)),
  };
}

function withoutBestTrades(trades) {
  const drop = Math.ceil(trades.length * 0.01);
  return mean([...trades].sort((a, b) => b.ret - a.ret).slice(drop).map(t => t.ret));
}

// "Best" = largest summed trade return.
function withoutBestSymbols(trades, count = 3) {
  const total = new Map();
  for (const t of trades) total.set(t.symbol, (total.get(t.symbol) || 0) + t.ret);
  const best = [...total].sort((a, b) => b[1] - a[1]).slice(0, count).map(x => x[0]);
  return { symbols: best, mean: mean(trades.filter(t => !best.includes(t.symbol)).map(t => t.ret)) };
}

module.exports = { summarize, withoutBestTrades, withoutBestSymbols };
