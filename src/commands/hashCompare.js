const crypto = require('crypto');
const fs = require('fs').promises;
const { pipeline } = require('stream/promises');
const { createReadStream } = require('fs');
const { Writable } = require('stream');

const ALLOWED_ALGORITHMS = new Set(['sha256', 'md5', 'sha512']);

async function hashCompare(inputPath, hashFilePath, algorithm = 'sha256') {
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
    const computed = hashObj.digest('hex');
    const expectedContent = await fs.readFile(hashFilePath, 'utf8');
    const expected = expectedContent.trim().replace(/\r?\n$/, '').split(/\s+/).pop();
    const match = computed.toLowerCase() === (expected || '').toLowerCase();
    console.log(match ? 'OK' : 'MISMATCH');
    return true;
  } catch {
    return false;
  }
}

module.exports = { hashCompare };
