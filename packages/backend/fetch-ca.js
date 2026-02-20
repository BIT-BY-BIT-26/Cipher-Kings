'use strict';
const tls = require('tls');
const fs = require('fs');
process.chdir('d:/webdev/Cipher-Kings/packages/backend');

const sock = tls.connect({
  host: 'medichain-medichaindb.j.aivencloud.com',
  port: 15613,
  rejectUnauthorized: false,
  servername: 'medichain-medichaindb.j.aivencloud.com',
}, function() {
  var cert = sock.getPeerCertificate(true);
  var curr = cert;
  var depth = 0;
  while (curr.issuerCertificate && curr.issuerCertificate.fingerprint !== curr.fingerprint && depth++ < 10) { curr = curr.issuerCertificate; }
  var b64 = Buffer.from(curr.raw).toString('base64').match(/.{1,64}/g).join('\n');
  var pem = '-----BEGIN CERTIFICATE-----\n' + b64 + '\n-----END CERTIFICATE-----\n';
  fs.mkdirSync('certs', {recursive:true});
  fs.writeFileSync('certs/ca.pem', pem);
  console.log('Root CA:', curr.subject && curr.subject.CN);
  console.log('Saved certs/ca.pem');
  sock.destroy(); process.exit(0);
});
sock.on('timeout', function(){ console.error('TIMEOUT'); process.exit(1); });
sock.on('error', function(e){ console.error('ERROR:', e.message); process.exit(1); });
