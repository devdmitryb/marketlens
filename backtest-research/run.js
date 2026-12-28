// Entry point: node backtest-research/run.js [--dry-run]
// Kept in old-style syntax so an old Node prints this message instead of a parse error.
var major = Number(process.versions.node.split('.')[0]);
if (major < 20) {
  console.error('Node 20 or newer is required (found ' + process.version + '). Run: nvm use 20');
  process.exit(1);
}
require('./main').main(process.argv.slice(2));
