const crypto = require('crypto');
const fs = require('fs');
const { pipeline } = require('stream/promises');
const { createReadStream } = require('fs');
const { Writable } = require('stream');

const ALLOWED_ALGORITHMS = new Set(['sha256', 'md5', 'sha512']);

async function hash(inputPath, algorithm = 'sha256', save = false) {
  if (!ALLOWED_ALGORITHMS.has(algorithm)) return false;
  try {
    const hashObj = crypto.createHash(algorithm);
    const readStream = createReadStream(inputPath);
    const sink = new Writable({
      write(chunk, encoding, callback) {
        hashObj.update(chunk);
        callback(null);
      },
    });
    await pipeline(readStream, sink);
    const digest = hashObj.digest('hex');
    console.log(`${algorithm}: ${digest}`);
    if (save) {
      const outPath = inputPath + '.' + algorithm;
      await fs.promises.writeFile(outPath, `${algorithm}: ${digest}\n`, 'utf8');
    }
    return true;
  } catch {
    return false;
  }
}

module.exports = { hash };
