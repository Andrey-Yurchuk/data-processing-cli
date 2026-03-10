const readline = require('readline');
const { up, cd, ls } = require('./navigation.js');

function startRepl(state) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let closed = false;
  rl.on('close', () => { closed = true; });
  rl.on('SIGINT', () => {
    console.log('\nThank you for using Data Processing CLI!');
    rl.close();
    process.exit(0);
  });

  function prompt() {
    if (closed) return;
    rl.question('> ', async (line) => {
      if (closed) return;
      const trimmed = line.trim();
      if (!trimmed) {
        if (!closed) prompt();
        return;
      }

      const parts = trimmed.split(/\s+/);
      const command = parts[0];
      const args = parts.slice(1);

      if (command === '.exit') {
        console.log('Thank you for using Data Processing CLI!');
        rl.close();
        process.exit(0);
        return;
      }

      if (command === 'up') {
        const moved = await up(state);
        if (moved) {
          console.log(state.cwd);
        }
        if (!closed) prompt();
        return;
      }

      if (command === 'cd') {
        const pathArg = args.join(' ').trim();
        if (!pathArg) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await cd(state, pathArg);
        if (ok) {
          console.log(state.cwd);
        } else {
          console.log('Operation failed');
        }
        if (!closed) prompt();
        return;
      }

      if (command === 'ls') {
        const ok = await ls(state);
        if (ok) {
          console.log(state.cwd);
        } else {
          console.log('Operation failed');
        }
        if (!closed) prompt();
        return;
      }

      console.log('Invalid input');
      if (!closed) prompt();
    });
  }

  prompt();
}

module.exports = { startRepl };
