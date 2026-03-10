const fs = require('fs').promises;
const { createWriteStream } = require('fs');

async function jsonToCsv(inputPath, outputPath) {
  try {
    const content = await fs.readFile(inputPath, 'utf8');
    const arr = JSON.parse(content);
    if (!Array.isArray(arr) || arr.length === 0) {
      return false;
    }
    const headers = Object.keys(arr[0]);
    const writeStream = createWriteStream(outputPath, { encoding: 'utf8' });
    writeStream.write(headers.join(',') + '\n');
    for (const obj of arr) {
      const row = headers.map((h) => (obj[h] !== undefined && obj[h] !== null ? String(obj[h]) : ''));
      writeStream.write(row.join(',') + '\n');
    }
    await new Promise((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
      writeStream.end();
    });
    return true;
  } catch {
    return false;
  }
}

module.exports = { jsonToCsv };
