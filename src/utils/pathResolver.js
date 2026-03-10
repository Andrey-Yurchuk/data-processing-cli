const path = require('path');

function resolvePath(cwd, inputPath) {
  return path.resolve(cwd, inputPath);
}

module.exports = { resolvePath };
