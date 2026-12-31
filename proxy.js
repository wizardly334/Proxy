const http = require('http');
const https = require('https');

// ==================== CONFIG ====================
// The AI provider you want to reach (override with env var TARGET)
const TARGET = process.env.TARGET || 'https://api.numes.ai/api/v1';

const PORT = process.env.PORT || 8080;
// ================================================

http.createServer((req, res) => {
  // CORS headers — allows your extension to call this from any origin
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = TARGET + req.url;

  const proxyReq = https.request(url, {
    method: req.method,
    headers: {
      ...req.headers,
      host: new URL(TARGET).host,
      origin: new URL(TARGET).origin,
      referer: TARGET + '/'
    }
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err.message);
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Proxy error: ' + err.message);
  });

  req.pipe(proxyReq);
}).listen(PORT, '0.0.0.0', () => {
  console.log('Proxy running on http://0.0.0.0:' + PORT);
  console.log('Forwarding to ' + TARGET);
});
