'use strict';

const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { networkInterfaces } = require('node:os');
const { join } = require('node:path');

const page = join(__dirname, '粒子圣诞树.html');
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

const server = createServer(async (request, response) => {
  if (request.url.split('?')[0] !== '/') {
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
});
