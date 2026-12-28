// Fixed settings of the forward test. The trading rules themselves live in backtest-research/.
module.exports = {
  START: '2027-01-01',          // no signal before this date
  FIRST_LOAD_FROM: '2025-07-01', // over 252 sessions before START
  POSITION_SIZE: 1000,
  STOPPED_AFTER_SESSIONS: 10,   // no new bar this long = stopped trading
  MAX_MISSING_SHARE: 0.05,      // more than this without the day's bar: wait until the next open
  ACCOUNTS: [
    { id: 'trend', name: 'Trend' },
    { id: 'pullback', name: 'Pullback' },
    { id: 'top20', name: 'Trend Top 20' },
    { id: 'random', name: 'Random (control)' },
  ],
};
