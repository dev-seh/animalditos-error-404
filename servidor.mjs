// node servidor.mjs [--celu]   --celu lo abre a la red local para probar en el telefono
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';
const R = path.dirname(fileURLToPath(import.meta.url)), OK = ['index.html', 'DIALOGOS.txt', 'src/', 'audio/', 'data/niveles/', 'node_modules/three/build/'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg' };
export const crear = (extra = []) => http.createServer((q, s) => {
  let u; try { u = path.posix.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).slice(1) || 'index.html'; } catch { s.statusCode = 400; return s.end(); }
  const f = path.join(R, u); if (u.includes('\\') || ![...OK, ...extra].some((o) => o.endsWith('/') ? u.startsWith(o) : u == o) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { s.statusCode = 404; return s.end('ERROR 404'); }
  s.setHeader('content-type', MIME[path.extname(f)] ?? 'application/octet-stream'); s.setHeader('cache-control', 'no-cache'); fs.createReadStream(f).pipe(s);
});
if (process.argv[1] == fileURLToPath(import.meta.url)) { const celu = process.argv.includes('--celu'), PORT = 5180; crear().listen(PORT, celu ? '0.0.0.0' : '127.0.0.1', () => { console.log(`http://127.0.0.1:${PORT}`); if (celu) for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family == 'IPv4' && !a.internal) console.log(`celu: http://${a.address}:${PORT}`); }); }
