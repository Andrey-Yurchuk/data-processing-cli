const readline = require('readline');
const { up, cd, ls } = require('./navigation.js');
const { parseArgs } = require('./utils/argParser.js');
const { resolvePath } = require('./utils/pathResolver.js');
const { csvToJson } = require('./commands/csvToJson.js');
const { jsonToCsv } = require('./commands/jsonToCsv.js');
const { count } = require('./commands/count.js');
const { hash } = require('./commands/hash.js');
const { hashCompare } = require('./commands/hashCompare.js');
const { encrypt } = require('./commands/encrypt.js');
const { decrypt } = require('./commands/decrypt.js');
const { logStats } = require('./commands/logStats.js');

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

      const parsed = parseArgs(args);
      const resolve = (p) => (p ? resolvePath(state.cwd, p) : null);

      if (command === 'csv-to-json') {
        const input = resolve(parsed.input);
        const output = resolve(parsed.output);
        if (!input || !output) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await csvToJson(input, output);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'json-to-csv') {
        const input = resolve(parsed.input);
        const output = resolve(parsed.output);
        if (!input || !output) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await jsonToCsv(input, output);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'count') {
        const input = resolve(parsed.input);
        if (!input) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await count(input);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'hash') {
        const input = resolve(parsed.input);
        if (!input) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const algorithm = parsed.algorithm || 'sha256';
        const save = !!parsed.save;
        const ok = await hash(input, algorithm, save);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'hash-compare') {
        const input = resolve(parsed.input);
        const hashFile = resolve(parsed.hash);
        if (!input || !hashFile) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const algorithm = parsed.algorithm || 'sha256';
        const ok = await hashCompare(input, hashFile, algorithm);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'encrypt') {
        const input = resolve(parsed.input);
        const output = resolve(parsed.output);
        const password = parsed.password;
        if (!input || !output || !password) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await encrypt(input, output, password);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'decrypt') {
        const input = resolve(parsed.input);
        const output = resolve(parsed.output);
        const password = parsed.password;
        if (!input || !output || !password) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await decrypt(input, output, password);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
        if (!closed) prompt();
        return;
      }

      if (command === 'log-stats') {
        const input = resolve(parsed.input);
        const output = resolve(parsed.output);
        if (!input || !output) {
          console.log('Invalid input');
          if (!closed) prompt();
          return;
        }
        const ok = await logStats(input, output);
        if (ok) console.log(state.cwd);
        else console.log('Operation failed');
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
