const path = require('path');
const fs = require('fs').promises;
const { resolvePath } = require('./utils/pathResolver.js');

async function up(state) {
  const parent = path.dirname(state.cwd);
  if (parent === state.cwd) {
    return false;
  }
  state.cwd = parent;
  return true;
}

async function cd(state, dirPath) {
  const resolved = resolvePath(state.cwd, dirPath);
  try {
    const stat = await fs.stat(resolved);
    if (!stat.isDirectory()) {
      return false;
    }
    state.cwd = resolved;
    return true;
  } catch {
    return false;
  }
}

async function ls(state) {
  try {
    const entries = await fs.readdir(state.cwd, { withFileTypes: true });
    const folders = entries.filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
    const files = entries.filter((e) => e.isFile()).sort((a, b) => a.name.localeCompare(b.name));
    for (const e of folders) {
      console.log(`${e.name}    [folder]`);
    }
    for (const e of files) {
      console.log(`${e.name}    [file]`);
    }
    return true;
  } catch {
    return false;
  }
}

module.exports = { up, cd, ls };
