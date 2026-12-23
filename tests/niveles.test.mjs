// Cada nivel: se gana jugando a tiempo, aguanta error humano, se castiga el azar, se puede retomar de cada parte, y dura lo que dura el tema
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs'; import { jugar, cargar, NIV, G, azar } from './bots.mjs'; import { NOMBRE, VOZ } from '../src/cine/voces.js';
// el guion importa curvas de la libreria grafica, que necesita navegador: aca van de mentira
const GUION = (await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(new URL('../src/cine/guion.js', import.meta.url), 'utf8').replace(/^import .*$/m, 'const clamp = 0, ease = 0, back = 0, out = 0, lerp = 0, twos = 0;')))).GUION;
const N = process.env.NIVELES?.split(',') ?? NIV;
for (const id of N) test(id + ' ' + G[id].titulo, async () => {
  const c = await cargar(id), a = jugar(id, c); assert.equal(a.fin, 'ganaste', 'a tiempo'); assert.ok(Math.abs(a.t - G[id].dur) < .3, 'dura lo que el tema'); assert.equal(a.rango(), 'S');
  for (let i = 1; i <= 3; i++) assert.equal(jugar(id, c, { err: azar(i * 7919, .1) }).fin, 'ganaste', 'error humano de 100 ms');
  /* sin compas no hay pulso que errar: ahi lo mide caza.test */ if (!a.suelta) { const mal = [1, 2, 3].map((i) => jugar(id, c, { err: azar(i * 104729, .34) })); assert.ok(mal.every((s) => s.fin != 'ganaste' || s.puntos < a.puntos * .75), 'el azar rinde menos'); }
  const q = jugar(id, c, { quieto: true }); if (id != '19') assert.equal(q.fin, 'apagado', 'quieto pierde');
  a.sec.forEach((s, i) => { assert.ok(a.tc(s.c) < G[id].dur - 5); if (i) assert.equal(jugar(id, c, { desde: i }).fin, 'ganaste', 'retomar ' + s.nombre); });
  for (const dt of [1 / 30, 1 / 144]) assert.equal(jugar(id, c, { dt }).fin, 'ganaste', 'cuadros ' + dt);
});
test('guion completo', () => { for (const id of [...NIV, '17', 'fin']) { assert.ok(GUION[id], id); for (const e of GUION[id]) for (const [q, s] of e.l) if (q) { assert.ok(NOMBRE[q] && VOZ[q], q); assert.ok(s.length < 95, s); } } });
