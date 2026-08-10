'use strict';

const net = require('net');

const PORT = 3000;


function buildResponse(statusCode, statusText, headers, body) {
  const headerLines = Object.entries(headers)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\r\n');

  return (
    `HTTP/1.1 ${statusCode} ${statusText}\r\n` +
    `${headerLines ? headerLines + '\r\n' : ''}` +
    `Content-Length: ${Buffer.byteLength(body)}\r\n` +
    `Connection: close\r\n` +
    `\r\n` +
    `${body}`
  );
}

function parseRequest(buff) {
  const headerEnd = buff.indexOf('\r\n\r\n');
  if (headerEnd === -1) return null;
  const [requestLine, ...headerLines] = buff.slice(0, headerEnd).split('\r\n');
  const [method, path, httpVersion] = requestLine.split(' ');
  const headers = Object.fromEntries(
    headerLines.map((line) => {
      const i = line.indexOf(':');
      return [line.slice(0, i).toLowerCase(), line.slice(i + 1).trim()];
    }),
  );
  return { method, path, httpVersion, headers };
}

function handleRequest(request) {
  if(request.path === '/') {
    return buildResponse(200, 'OK', {'Content-Type': 'text/plain; charset=utf-8'}, 'Hello, World!');
  }
  if (request.path === '/headers') {
    const dump = Object.entries(request.headers).map(([key, value]) => `${key}: ${value}`).join('\n');
    return buildResponse(200, 'OK', {'Content-Type': 'text/plain; charset=utf-8'}, dump + '\n');
  }
  return buildResponse(404, 'Not Found', {'Content-Type': 'text/plain; charset=utf-8'}, 'Not Found');
}

function createConnectionHandler() {
  return (socket) => {
    let buff = '';
    socket.on('data', (chunk) => {
      buff += chunk.toString('latin1');
      const request = parseRequest(buff);
      if (!request) return;
      socket.write(handleRequest(request));
      socket.end();
    });
  }
}

function startServer() {
  const server = net.createServer(createConnectionHandler());

  server.listen(PORT, () => {
    console.log(`HTTP server listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = {
  parseRequest,
  buildResponse,
  handleRequest,
  createConnectionHandler,
  PORT,
};

