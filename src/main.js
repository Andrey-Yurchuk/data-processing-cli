const os = require('os');
const { startRepl } = require('./repl.js');

function main() {
  const state = {
    cwd: os.homedir(),
  };

  console.log('Welcome to Data Processing CLI!');
  console.log(`You are currently in ${state.cwd}`);

  startRepl(state);
}

main();
