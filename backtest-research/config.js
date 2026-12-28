// Every rule and threshold of the study. Fixed before seeing results.
module.exports = {
  SEED: 20260101,
  HOLDOUT_SEED: 20270101,
  SAMPLE_SIZE: 800,
  DRY_ACTIVE: 15,
  DRY_DELISTED: 5,
  DRY_MIN_ELIGIBLE_DAYS: 250, // dry run only, so that there are trades to inspect
  DATA_FROM: '2018-01-01',
  SIGNALS_FROM: '2019-01-01',
  MIN_DOLLAR_VOLUME: 5e6,
  MIN_PRICE: 1,
  ACTIVE_WITHIN_SESSIONS: 10,  // last bar this close to SPY's last bar = active
  MAX_GAP_DAYS: 30,            // longer hole in prices = possible reused ticker
  COST: 0.002,
  STOP: 0.15,
  // Reverse mergers can't be told apart from plain renames in the data, so they are listed by hand.
  REVERSE_MERGERS: { GRYP: 'Akerna merged into Gryphon Digital Mining (ticker change 2024-02-09)' },
  RANDOM_SEEDS: 100,
  // Income rows whose accepted date is not after the period end count from this many days after it.
  PLACEHOLDER_LAG_DAYS: 90,
  MIN_CALL_INTERVAL_MS: 500,   // 120 calls/min; the deployed app shares the key
};
