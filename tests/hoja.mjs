// contact sheets de personajes, objetos y fondos en .cache/fotos/h_*.jpg
import { chromium } from 'playwright-core'; import { crear } from '../servidor.mjs'; import fs from 'fs';
const srv = crear(['tests/']); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); fs.mkdirSync('.cache/fotos', { recursive: true });
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', (e) => console.error(e.stack)); p.on('console', (m) => m.type() == 'error' && console.error(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/tests/hoja.html`); await p.waitForFunction(() => window.listo, null, { timeout: 20000 });
for (const [n, q] of Object.entries({ p: 'p', o: 'o', f1: 'bosqueF,bosque,ds,tropical,ciudadita,aduana,cieloDia,dsMarco,placa', f2: 'montes,lomas,escena,techo,celda,astral,indoor,feria,mesa', f3: 'joyeria,velorio,autopista,nocheF,playa,living' })) { await p.evaluate((q) => hoja(q), q); await p.screenshot({ path: `.cache/fotos/h_${n}.jpg`, type: 'jpeg', quality: 80 }); }
await b.close(); srv.close(); process.exit(0);
