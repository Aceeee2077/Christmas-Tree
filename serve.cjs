'use strict';

const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { networkInterfaces } = require('node:os');
const { join } = require('node:path');

const page = join(__dirname, '圣诞树.html');
const privateIPv4 = /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/;
const adapters = Object.entries(networkInterfaces());
const addresses = adapters.flatMap(([name, entries]) => entries
  .filter(entry => entry.family === 'IPv4' && privateIPv4.test(entry.address))
  .map(entry => ({ name, address: entry.address })));
const wifi = addresses.find(entry => /wi-?fi|wlan|wireless/i.test(entry.name));
const host = process.argv[2] || (wifi || addresses[0])?.address;
const port = Number(process.argv[3] || 8080);

if (!addresses.some(entry => entry.address === host) || !Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('请连接局域网。可用 node serve.cjs <本机局域网 IP> <端口> 指定地址。');
  process.exit(1);
}

// Wishes live in memory for this serving session; restarting clears them.
const wishes = [];
const recentPosts = new Map();
let wishSerial = 1;
const MAX_WISHES = 200;

function sendJson(response, status, body) {
  const data = Buffer.from(JSON.stringify(body));
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': data.length,
    'Cache-Control': 'no-store'
  });
  response.end(data);
}

function cleanText(value, max) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on('data', chunk => {
      size += chunk.length;
      if (size > 4096) {
        reject(new Error('too large'));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch (error) {
        reject(error);
      }
    });
    request.on('error', reject);
  });
}

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];

  if (path === '/api/wishes') {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const data = Buffer.from(JSON.stringify({ wishes }));
      response.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': data.length,
        'Cache-Control': 'no-store'
      });
      response.end(request.method === 'HEAD' ? undefined : data);
      return;
    }
    if (request.method === 'POST') {
      const address = request.socket.remoteAddress || '';
      const now = Date.now();
      if (now - (recentPosts.get(address) || 0) < 4000) {
        sendJson(response, 429, { error: '请稍等几秒再发下一条' });
        return;
      }
      try {
        const body = await readJson(request);
        const name = cleanText(body.name, 16);
        const text = cleanText(body.text, 60);
        if (!text) {
          sendJson(response, 400, { error: '愿望不能为空' });
          return;
        }
        const wish = { id: wishSerial++, name, text, ts: now };
        wishes.push(wish);
        if (wishes.length > MAX_WISHES) wishes.splice(0, wishes.length - MAX_WISHES);
        recentPosts.set(address, now);
        sendJson(response, 201, { ok: true, wish });
      } catch {
        sendJson(response, 400, { error: '请求格式不正确' });
      }
      return;
    }
    response.writeHead(405, { Allow: 'GET, HEAD, POST' }).end();
    return;
  }

  if (path !== '/') {
    response.writeHead(404).end();
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const html = await readFile(page);
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length,
      'Cache-Control': 'no-store'
    });
    response.end(request.method === 'HEAD' ? undefined : html);
  } catch (error) {
    console.error('读取网页失败', error.message);
    response.writeHead(500).end();
  }
});

server.on('error', error => {
  console.error(`无法启动 http://${host}:${port}/ (${error.code})`);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log(`请用同一 Wi-Fi 下的手机浏览器打开 http://${host}:${port}/`);
  console.log('也可以在电脑浏览器打开后，用「场景设置 → 手机扫码打开」生成二维码。');
  console.log('许愿墙接口：GET /api/wishes · POST /api/wishes（本次运行期间有效）');
});
