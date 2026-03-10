# Data Processing CLI

An interactive command-line **data processing toolkit** built with Node.js. It runs as a persistent process and accepts commands in a REPL (Read-Eval-Print Loop).

## What it does

- **File system navigation:** move between directories (`up`, `cd`), list contents (`ls`).
- **Data processing:** CSV - JSON conversion, line/word/character counting, file hashing and hash comparison, file encryption/decryption (AES-256-GCM), and large log file analysis using Worker Threads.

All file operations use the **Streams API** (no full-file reads into memory). No external libraries - only built-in Node.js modules.

## Run

```bash
npm run start
```

Requires Node.js 24.10.0 or higher.
