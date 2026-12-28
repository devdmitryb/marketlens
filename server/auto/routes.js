// Read-only API of the auto accounts, for every logged-in user.
const express = require('express');
const { redact } = require('../redact');
const C = require('./config');
const store = require('./store');
const { accountStats } = require('./stats');

module.exports = function autoRoutes(auth) {
  const router = express.Router();
  router.get('/api/auto', auth, async (req, res) => {
    try {
      const [state, positions, errors] = await Promise.all([store.getState(), store.loadPositions(), store.getErrors()]);
      res.json({
        start: C.START,
        size: C.POSITION_SIZE,
        state,
        accounts: accountStats(positions),
        positions: positions.filter(p => p.status !== 'cancelled').map(({ twin, ...p }) => ({ ...p, twinSymbol: twin?.symbol })),
        errors,
      });
    } catch (e) {
      console.error('[auto] /api/auto failed:', redact(e.message));
      res.status(500).json({ error: 'Failed to load the auto accounts' });
    }
  });
  return router;
};
