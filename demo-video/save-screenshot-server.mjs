// Simple server to receive base64 screenshots from browser and save to disk
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMG_DIR = path.join(__dirname, 'public', 'images');

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.end();
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const { filename, data } = JSON.parse(body);
        const base64 = data.replace(/^data:image\/[a-z]+;base64,/, '');
        const outPath = path.join(IMG_DIR, filename);
        fs.mkdirSync(IMG_DIR, { recursive: true });
        fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
        console.log(`✅ Saved: ${outPath}`);
        res.end('ok');
      } catch (e) {
        res.statusCode = 500;
        res.end(e.message);
      }
    });
    return;
  }

  res.end('Screenshot save server ready');
});

server.listen(3099, () => {
  console.log('📸 Screenshot save server on port 3099');
});
