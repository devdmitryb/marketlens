// Figures for the account cards, from stored positions.
const C = require('./config');

const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const known = x => x !== null && x !== undefined;

// Returns are net of cost; open positions are valued at their last close.
function summarize(positions) {
  const entered = positions.filter(p => known(p.ret));
  const closed = entered.filter(p => p.status === 'closed');
  const open = entered.filter(p => p.status !== 'closed');
  const matched = entered.filter(p => known(p.spyRet));
  const pnl = list => list.reduce((s, p) => s + p.ret * C.POSITION_SIZE, 0);
  return {
    open: open.length,
    pending: positions.filter(p => p.status === 'pending').length,
    closed: closed.length,
    winners: closed.length ? closed.filter(p => p.ret > 0).length / closed.length : null,
    pnlClosed: pnl(closed),
    pnlOpen: pnl(open),
    meanReturn: mean(matched.map(p => p.ret)),
    meanSpy: mean(matched.map(p => p.spyRet)),
    meanExcess: mean(matched.map(p => p.ret - p.spyRet)),
  };
}

function accountStats(positions) {
  return C.ACCOUNTS.map(a => {
    const own = positions.filter(p => p.account === a.id);
    const out = { id: a.id, name: a.name, ...summarize(own) };
    if (a.id === 'random') {
      out.byShadow = C.ACCOUNTS.filter(x => x.id !== 'random')
        .map(x => ({ id: x.id, name: x.name, ...summarize(own.filter(p => p.shadows === x.id)) }));
    }
    return out;
  });
}

module.exports = { accountStats };
