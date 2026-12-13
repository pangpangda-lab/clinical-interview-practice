/* ============================================================
 * 本地静态服务器（零依赖）
 * 用法：node server.js  → 打开 http://localhost:5173
 * 为什么需要：某些浏览器对 file:// 下的 localStorage / 剪贴板限制更严；
 *            起一个本地服务最稳，也方便以后接模型代理。
 * ============================================================ */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 5173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'text/plain; charset=utf-8' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';

  if (rel === '/api/health') {
    return send(res, 200, JSON.stringify({
      ok: true,
      mode: 'rules',
      note: '当前为规则版；模型扮演病人尚未接入。'
    }), MIME['.json']);
  }

  const file = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden');

  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found: ' + rel);
    send(res, 200, data, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
  });
});

server.listen(PORT, () => {
  console.log('问诊练习已启动：http://localhost:' + PORT);
  console.log('停止：Ctrl+C');
});
