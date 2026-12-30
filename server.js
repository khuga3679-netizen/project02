// รัน: node server.js  แล้วเปิด http://localhost:3000  (Node 18 ขึ้นไป)
const http = require('http'), fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, 'index.html');
const ALLOW = ['daily-prices/product', 'production-index-month/product'];

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (code, type, body) => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8' }); res.end(body); };
  if (url.pathname === '/') return send(200, 'text/html', fs.readFileSync(PAGE));
  const api = url.pathname.replace('/nabc/', '');
  if (!ALLOW.includes(api)) return send(404, 'text/plain', 'not found');
  const token = process.env.NABC_TOKEN || req.headers['x-api-token'];
  try {
    const r = await fetch(`https://agriapi.nabc.go.th/api/${token ? '' : 'web/'}${api}${url.search}`,
      { headers: token ? { 'X-API-Token': token } : {}, signal: AbortSignal.timeout(15000) });
    send(r.status, 'application/json', await r.text());
  } catch (e) {
    console.error(e.cause || e);
    send(502, 'application/json', JSON.stringify({ error: e.message }));
  }
}).listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('server started'));
