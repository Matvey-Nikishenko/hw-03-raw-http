'use strict';

const tls = require('tls');
const fs = require('fs');
const path = require('path');

const { createConnectionHandler } = require('./server');

const PORT = 3443;

function startHttpsServer() {
  const keyPath = path.join(__dirname, '..', 'certs', 'key.pem');
  const certPath = path.join(__dirname, '..', 'certs', 'cert.pem');

  const key = fs.readFileSync(keyPath);
  const cert = fs.readFileSync(certPath);

  const server = tls.createServer(
    {
      key,
      cert,
    },
    createConnectionHandler(),
  );

  server.listen(PORT, () => {
    console.log(`HTTPS server listening on https://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startHttpsServer();
}
