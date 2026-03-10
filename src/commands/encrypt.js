const crypto = require('crypto');
const fs = require('fs');
const { pipeline } = require('stream/promises');
const { createReadStream, createWriteStream } = require('fs');
const { Transform } = require('stream');

async function encrypt(inputPath, outputPath, password) {
  try {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');

    const writeStream = createWriteStream(outputPath);
    writeStream.write(salt);
    writeStream.write(iv);

    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const transform = new Transform({
      transform(chunk, encoding, callback) {
        this.push(cipher.update(chunk));
        callback(null);
      },
      flush(callback) {
        this.push(cipher.final());
        this.push(cipher.getAuthTag());
        callback(null);
      },
    });

    await pipeline(
      createReadStream(inputPath),
      transform,
      writeStream
    );
    return true;
  } catch {
    return false;
  }
}

module.exports = { encrypt };
