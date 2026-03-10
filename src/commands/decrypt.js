const crypto = require('crypto');
const fs = require('fs').promises;
const { createReadStream, createWriteStream } = require('fs');
const { pipeline } = require('stream/promises');
const { Transform } = require('stream');

async function decrypt(inputPath, outputPath, password) {
  try {
    const stat = await fs.stat(inputPath);
    const size = stat.size;
    if (size < 16 + 12 + 16) return false;

    const fd = await fs.open(inputPath, 'r');
    const saltBuf = Buffer.alloc(16);
    const ivBuf = Buffer.alloc(12);
    const authTagBuf = Buffer.alloc(16);
    await fd.read(saltBuf, 0, 16, 0);
    await fd.read(ivBuf, 0, 12, 16);
    await fd.read(authTagBuf, 0, 16, size - 16);
    fd.close();

    const key = crypto.pbkdf2Sync(password, saltBuf, 100000, 32, 'sha256');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, ivBuf);
    decipher.setAuthTag(authTagBuf);

    const readStream = createReadStream(inputPath, { start: 28, end: size - 17 });
    const writeStream = createWriteStream(outputPath);

    const transform = new Transform({
      transform(chunk, encoding, callback) {
        this.push(decipher.update(chunk));
        callback(null);
      },
      flush(callback) {
        try {
          this.push(decipher.final());
          callback(null);
        } catch (e) {
          callback(e);
        }
      },
    });

    await pipeline(readStream, transform, writeStream);
    return true;
  } catch {
    return false;
  }
}

module.exports = { decrypt };
