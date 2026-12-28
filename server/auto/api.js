// Throttled FMP calls for the auto accounts, spaced out so the rest of the app is not rate limited.
const fmp = require('../fmp');

const INTERVAL_MS = 600;  // at most 100 calls a minute
const TIMEOUT_MS = 60000;
const RETRY_WAITS = [3000, 15000];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let next = 0;

async function call(fn) {
  for (let attempt = 0; ; attempt++) {
    const wait = next - Date.now();
    next = Math.max(next, Date.now()) + INTERVAL_MS;
    if (wait > 0) await sleep(wait);
    let timer;
    try {
      return await Promise.race([
        fn(),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('FMP call timed out')), TIMEOUT_MS); }),
      ]);
    } catch (e) {
      if (attempt >= RETRY_WAITS.length) throw e;
      await sleep(RETRY_WAITS[attempt]);
    } finally {
      clearTimeout(timer);
    }
  }
}

module.exports = {
  bars: (symbol, from) => call(() => fmp.getBars(symbol, from)),
  rawBars: (symbol, from) => call(() => fmp.getRawBars(symbol, from)),
  grades: symbol => call(() => fmp.getGradesStrict(symbol)),
};
