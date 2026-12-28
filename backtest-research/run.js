// Entry point: node backtest-research/run.js [--dry-run | --round2 | --round2b]
// Kept in old-style syntax so an old Node prints this message instead of a parse error.
var major = Number(process.versions.node.split('.')[0]);
if (major < 20) {
  console.error('Node 20 or newer is required (found ' + process.version + '). Run: nvm use 20');
  process.exit(1);
}
var args = process.argv.slice(2);
if (args[0] === '--round2') require('./round2').main(args.slice(1));
else if (args[0] === '--round2b') require('./round2b').main(args.slice(1));
else require('./main').main(args);
