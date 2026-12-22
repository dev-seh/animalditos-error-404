// node tests/retrato.mjs salida.jpg   Seh y Briz juntos: cuerpo entero y cara de cerca.
import { chromium } from 'playwright-core'; import { crear } from '../servidor.mjs';
const srv = crear(['tests/']); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }), p = await br.newPage({ viewport: { width: 1280, height: 720 } });
p.on('pageerror', (e) => console.error('ERROR', e.stack));
await p.goto(`http://127.0.0.1:${srv.address().port}`); await p.waitForFunction(() => window.J, null, { timeout: 60000 });
await p.addStyleTag({ content: '#menu, #hud, #ayuda, #globo { display: none !important } body > *:not(canvas):not(:has(canvas)) { display: none !important }' });
await p.evaluate(async () => { window.requestAnimationFrame = () => 0; await new Promise((r) => setTimeout(r, 100)); const { Puppet } = await import('/src/motor/puppets.js'); const { capa, Vista } = await import('/src/motor/vista.js'); J.stage.fade?.(0); J.stage.light?.({ amb: '#ffffff', ambI: 1.6 }); if (J.cine) J.stage.scene.remove(J.cine.R);
  const { P, plane, tex, drawBox } = await import('/src/motor/lib.js'); const f = plane(tex(drawBox([-10, -6, 10, 6], (g) => P.rect(g, -10, -6, 20, 12, '#8fb7a6'), { ppu: 20 })), 20, 12); f.renderOrder = -5; J.stage.scene.add(f);
  const mudo = Object.assign(() => 'X', { pico: () => 0 }); const pon = (id, o, n) => { const q = new Puppet(id); (capa ?? (() => 0))(q, n); J.stage.scene.add(q); q.act(.6, mudo, o); };
  pon('seh', { x: -6, y: -3.6, s: 1 }, 20); pon('briz', { x: -3, y: -3.6, s: 1 }, 21); pon('briz', { x: -.2, y: -3.6, s: 1, flip: true }, 21); pon('briz', { x: 3.6, y: -9, s: 2.6 }, 22); J.stage.render(); });
await p.screenshot({ path: process.argv[2], type: 'jpeg', quality: 90 }); await br.close(); srv.close();
