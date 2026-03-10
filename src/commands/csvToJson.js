const { pipeline } = require('stream/promises');
const { createReadStream, createWriteStream } = require('fs');
const { Transform } = require('stream');

async function csvToJson(inputPath, outputPath) {
  try {
    const readStream = createReadStream(inputPath, { encoding: 'utf8' });
    const writeStream = createWriteStream(outputPath, { encoding: 'utf8' });

    let headers = null;
    let isFirst = true;
    let buffer = '';

    const transform = new Transform({
      transform(chunk, encoding, callback) {
        buffer += chunk.toString();
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        let out = '';
        for (const line of lines) {
          if (!line.trim()) continue;
          if (!headers) {
            headers = line.split(',').map((h) => h.trim());
            continue;
          }
          const values = line.split(',');
          const obj = {};
          headers.forEach((h, i) => {
            obj[h] = values[i] !== undefined ? values[i].trim() : '';
          });
          if (!isFirst) out += ',\n';
          isFirst = false;
          out += '  ' + JSON.stringify(obj);
        }
        if (out) callback(null, out);
        else callback(null);
      },
      flush(callback) {
        let prefix = '';
        if (buffer.trim() && headers) {
          const values = buffer.split(',');
          const obj = {};
          headers.forEach((h, i) => {
            obj[h] = values[i] !== undefined ? values[i].trim() : '';
          });
          if (!isFirst) prefix = ',\n';
          this.push(prefix + '  ' + JSON.stringify(obj));
        }
        callback(null);
      },
    });

    const wrap = new Transform({
      transform(chunk, encoding, callback) {
        if (!this._started) {
          this._started = true;
          this.push('[\n' + chunk);
        } else {
          this.push(chunk);
        }
        callback(null);
      },
      flush(callback) {
        this.push(this._started ? '\n]\n' : '[]\n');
        callback(null);
      },
    });

    await pipeline(readStream, transform, wrap, writeStream);
    return true;
  } catch {
    return false;
  }
}

module.exports = { csvToJson };
