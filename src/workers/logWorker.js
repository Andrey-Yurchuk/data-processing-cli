const { workerData, parentPort } = require('worker_threads');

const chunk = workerData.chunk || '';
const lines = chunk.split(/\r?\n/).filter((line) => line.trim());

let total = 0;
const levels = {};
const status = {};
const pathCounts = {};
let responseTimeSum = 0;

for (const line of lines) {
  const parts = line.trim().split(/\s+/);
  if (parts.length < 7) continue;
  const [timestamp, level, service, statusCode, responseTimeMs, method, ...pathParts] = parts;
  const path = pathParts.join(' ');

  total += 1;
  levels[level] = (levels[level] || 0) + 1;
  const statusClass = (statusCode[0] || '') + 'xx';
  status[statusClass] = (status[statusClass] || 0) + 1;
  pathCounts[path] = (pathCounts[path] || 0) + 1;
  const ms = parseInt(responseTimeMs, 10);
  if (!Number.isNaN(ms)) responseTimeSum += ms;
}

parentPort.postMessage({
  total,
  levels,
  status,
  pathCounts,
  responseTimeSum,
});
