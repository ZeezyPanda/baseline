'use strict';
// Baseline — static file server, no dependencies.
// The app is entirely client-side; all tracked data lives in the browser's
// localStorage, so there is no database and nothing is ever uploaded.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5600;
const ROOT = path.join(__dirname, 'public');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function send(res, code, body, headers) {
  res.writeHead(code, Object.assign({ 'X-Content-Type-Options': 'nosniff' }, headers || {}));
  res.end(body);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (err) {
    return send(res, 400, 'Bad request', { 'Content-Type': 'text/plain' });
  }

  if (pathname === '/') pathname = '/index.html';

  // Resolve inside ROOT only — blocks ../ traversal.
  const filePath = path.join(ROOT, pathname);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    return send(res, 403, 'Forbidden', { 'Content-Type': 'text/plain' });
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Unknown path: hand back the app shell so client routing still works.
      return fs.readFile(path.join(ROOT, 'index.html'), (e2, shell) => {
        if (e2) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
        send(res, 200, shell, { 'Content-Type': TYPES['.html'] });
      });
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';
    // Code and the worker are revalidated every load, so a deploy actually
    // reaches people. Images and icons never change, so they cache hard.
    const immutable = ext === '.png' || ext === '.jpg' || ext === '.jpeg'
      || ext === '.svg' || ext === '.ico';
    const cache = immutable ? 'public, max-age=604800' : 'no-cache';
    send(res, 200, data, { 'Content-Type': type, 'Cache-Control': cache });
  });
});

server.listen(PORT, () => {
  console.log(`Baseline running at http://localhost:${PORT}`);
});
