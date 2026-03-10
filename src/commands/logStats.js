const os = require('os');
const path = require('path');
const fs = require('fs').promises;
const { Worker } = require('worker_threads');

function splitIntoChunks(content, n) {
  if (n <= 1) return [content];
  const chunkSize = Math.ceil(content.length / n);
  const chunks = [];
  let start = 0;
  for (let i = 0; i < n; i++) {
    let end;
    if (i === n - 1) {
      end = content.length;
    } else {
      const nextStart = start + chunkSize;
      const newline = content.indexOf('\n', nextStart);
      end = newline === -1 ? content.length : newline + 1;
    }
    chunks.push(content.slice(start, end));
    start = end;
  }
  return chunks.filter((c) => c.length > 0);
}

function mergePartials(partials) {
  const total = partials.reduce((s, p) => s + p.total, 0);
  const levels = {};
  const status = {};
  const pathCounts = {};
  let responseTimeSum = 0;

  for (const p of partials) {
    for (const [k, v] of Object.entries(p.levels || {})) {
      levels[k] = (levels[k] || 0) + v;
    }
    for (const [k, v] of Object.entries(p.status || {})) {
      status[k] = (status[k] || 0) + v;
    }
    for (const [k, v] of Object.entries(p.pathCounts || {})) {
      pathCounts[k] = (pathCounts[k] || 0) + v;
    }
    responseTimeSum += p.responseTimeSum || 0;
  }

  const topPaths = Object.entries(pathCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([pathName, count]) => ({ path: pathName, count }));

  const avgResponseTimeMs = total > 0 ? Math.round((responseTimeSum / total) * 100) / 100 : 0;

  return {
    total,
    levels,
    status,
    topPaths,
    avgResponseTimeMs,
  };
}

async function logStats(inputPath, outputPath) {
  try {
    const content = await fs.readFile(inputPath, 'utf8');
    const n = Math.max(1, os.cpus().length);
    const chunks = splitIntoChunks(content, n);

    const workerPath = path.join(__dirname, '..', 'workers', 'logWorker.js');
    const partials = await Promise.all(
      chunks.map(
        (chunk) =>
          new Promise((resolve, reject) => {
            const worker = new Worker(workerPath, {
              workerData: { chunk },
            });
            worker.on('message', resolve);
            worker.on('error', reject);
            worker.on('exit', (code) => {
              if (code !== 0) reject(new Error(`Worker exited with ${code}`));
            });
          })
      )
    );

    const result = mergePartials(partials);
    await fs.writeFile(outputPath, JSON.stringify(result, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
}

module.exports = { logStats };
