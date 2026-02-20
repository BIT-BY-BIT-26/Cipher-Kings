const net = require('net');
const tls = require('tls');
const fs = require('fs');

// Keep process alive until done
const keepAlive = setInterval(() => {}, 30000);

// PostgreSQL SSL startup packet (8 bytes: len=8, code=80877103)
const sslRequest = Buffer.alloc(8);
sslRequest.writeInt32BE(8, 0);
sslRequest.writeInt32BE(80877103, 4);

console.log('Connecting to Aiven...');

const sock = net.createConnection(
  { host: 'medichain-medichaindb.j.aivencloud.com', port: 15613 },
  () => {
    console.log('TCP connected, sending SSL startup packet...');
    sock.write(sslRequest);
  },
);

sock.on('timeout', () => {
  console.error('TCP socket timeout');
  clearInterval(keepAlive);
  sock.destroy();
});
sock.on('error', (e) => {
  console.error('TCP error:', e.message);
  clearInterval(keepAlive);
});
sock.on('close', () => {
  console.log('Socket closed');
  clearInterval(keepAlive);
});

sock.once('data', (data) => {
  console.log('Server response byte:', data[0], '(83 = S = SSL OK)');
  if (data[0] !== 83) {
    console.error('Server rejected SSL');
    sock.destroy();
    return;
  }

  const tlsSock = tls.connect(
    {
      socket: sock,
      rejectUnauthorized: false,
      servername: 'medichain-medichaindb.j.aivencloud.com',
    },
    () => {
      console.log('TLS handshake complete');
      const cert = tlsSock.getPeerCertificate(true);

      // Walk to root CA
      let curr = cert;
      let depth = 0;
      while (curr.issuerCertificate && curr.issuerCertificate !== curr && depth < 10) {
        curr = curr.issuerCertificate;
        depth++;
      }

      const b64 = curr.raw.toString('base64').replace(/.{64}/g, '$&\n');
      const pem = `-----BEGIN CERTIFICATE-----\n${b64}\n-----END CERTIFICATE-----\n`;

      fs.mkdirSync('certs', { recursive: true });
      fs.writeFileSync('certs/aiven-ca.pem', pem);

      console.log('Root CA subject :', JSON.stringify(curr.subject));
      console.log('Root CA issuer  :', JSON.stringify(curr.issuer));
      console.log('Saved to: certs/aiven-ca.pem');

      tlsSock.destroy();
      process.exit(0);
    },
  );

  tlsSock.on('error', (e) => {
    console.error('TLS error:', e.message);
    process.exit(1);
  });
});
