// Round 2 data: quarterly income statements and open-market insider purchases.
const fmp = require('./fmp');

const fileName = sym => sym.replace(/[^A-Za-z0-9-]/g, '_');
const PAGE = 1000;

async function income(symbol) {
  return fmp.get(`/income-statement?symbol=${encodeURIComponent(symbol)}&period=quarter&limit=40`, `income/${fileName(symbol)}`);
}

async function purchases(symbol) {
  const rows = [];
  for (let page = 0; page < 20; page++) {
    const part = await fmp.get(
      `/insider-trading/search?symbol=${encodeURIComponent(symbol)}&transactionType=P-Purchase&page=${page}&limit=${PAGE}`,
      `insider/${fileName(symbol)}-${page}`);
    rows.push(...part);
    if (part.length < PAGE) return rows;
  }
  throw new Error(`STOP: more insider pages than expected for ${symbol}`);
}

async function addExtras(stocks, { wantIncome = true, wantInsiders = true } = {}) {
  let done = 0;
  for (const s of stocks) {
    if (wantIncome) s.income = await income(s.symbol);
    if (wantInsiders) s.insiders = await purchases(s.symbol);
    if (++done % 100 === 0) console.log(`  extra data for ${done} symbols (${fmp.stats.network} calls)`);
  }
}

module.exports = { addExtras };
