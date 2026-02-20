/**
 * warm-and-push.js
 * Pre-warms TCP to Aiven (which takes ~4s on cold start) then runs prisma db push.
 */
const net = require('net');
const { execSync } = require('child_process');

const host = 'medichain-medichaindb.j.aivencloud.com';
const port = 15613;

console.log(`Warming TCP connection to ${host}:${port}…`);
const t = Date.now();

const sock = net.createConnection({ host, port, timeout: 15000 }, () => {
  console.log(`TCP warmed (${Date.now() - t}ms) — running prisma db push…`);
  sock.destroy();

  try {
    execSync('npx prisma db push', { stdio: 'inherit' });
  } catch {
    process.exit(1);
  }
});

sock.on('timeout', () => { console.error('TCP warm-up timed out'); process.exit(1); });
sock.on('error', (e) => { console.error('TCP error:', e.message); process.exit(1); });
