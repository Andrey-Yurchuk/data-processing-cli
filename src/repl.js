const readline = require('readline');

function startRepl(state) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.on('SIGINT', () => {
    console.log('\nThank you for using Data Processing CLI!');
    rl.close();
    process.exit(0);
  });

  function prompt() {
    rl.question('> ', (line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        prompt();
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

      // TODO: dispatch to command handlers (up, cd, ls, etc.)
      console.log('Invalid input');
      prompt();
    });
  }

  prompt();
}

module.exports = { startRepl };
