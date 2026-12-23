import test from 'node:test'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
import { Sim } from '../src/niveles/n17/sim.js'; import { Grilla, juzgar, VENTANA } from '../src/nucleo/ritmo.js'; import { Reloj } from '../src/nucleo/reloj.js'; import { radial } from '../src/nucleo/entrada.js';
const azar = (n, k) => { let s = n; return () => { s = (s * 16807) % 2147483647; return (s / 2147483647 * 2 - 1) * k; }; };
/** decide por un jugador: err = error de tiempo al atacar y defender; ataca = usa A y B; defiende = esquiva */
const cerebro = ({ err, ataca, defiende }) => { let kU = 0, e = err(); const plan = new Map(); return (s) => {
  const t = s.t, { j, c, g } = s, d = Math.sign(c.x - j.x) || 1, mov = { x: 0, y: 0 }, am = s.act.filter((a) => a.tipo != 'nota' && t < a.t + .3).sort((a, b) => a.t - b.t)[0], q = am && (plan.get(am) ?? plan.set(am, err()).get(am)); let ocupado = false;
  if (defiende && am) { const r = am.t + q - t; if (am.tipo == 'H' && r < .16 && r > -.12) { mov.y = -1; ocupado = true; } if (am.tipo == 'L' && r < .3 && r > .1) mov.y = 1; if (am.tipo == 'P' && r < .4 && r > .2) mov.y = 1; if (am.tipo == 'R' && am.x != null && t < am.t && Math.abs(j.x - am.x) < 1.5) mov.x = am.x > 0 ? -1 : 1; }
  if (defiende && s.proy.some((p) => p.de == 'c' && Math.abs(p.x - j.x) < 1.3)) { mov.y = -1; ocupado = true; }
  const cerca = Math.abs(c.x - j.x) < 2.6; if (!mov.x && !cerca && t < c.abierto) mov.x = d;
  if (ataca && t >= g.t(kU) + e) { kU = Math.floor(g.k(t) + 1e-6) + 1; if (g.t(kU) - t < .3) kU++; e = err(); if (s.fase == 2) s.pulsar('A', t); else if (s.humo >= 100) { s.pulsar('A', t); s.pulsar('B', t); } else if (!ocupado) s.pulsar(cerca ? 'A' : 'B', t); }
  return mov; }; };
export function bot({ err = () => 0, desde = 0, ataca = true, defiende = true, dt = 1 / 60, info = [], quien = 0, cambia = 0, coop = false } = {}) {
  let kC = 32 + cambia, usos = 0; const s = new Sim({ quien, coop }), J = [0, 1].map(() => cerebro({ err, ataca, defiende })); if (desde) s.desde(desde);
  while (!s.fin && s.t < 160) { const t = s.t; s.ev.splice(0).forEach((v) => { if (v.tipo == 'ko') info.push([s.fase, +((s.tc([25, 43, 0, 55.5][s.fase]) - t)).toFixed(1), Math.round(s.vida)]); if (v.tipo == 'super') usos++; });
    const mov = J[0](s); if (coop) mov.dos = s.como(1, () => J[1](s)); if (cambia && s.g.k(t) > kC) { kC += cambia; s.cambiar(); } s.avanzar(t + dt, mov); }
  s.usos = usos; return s;
}
if (process.argv[2] == 'medir') { for (const coop of [false, true]) for (const k of [0, .08, .15, .25, .34]) { const r = []; let g = 0; for (let i = 1; i <= 8; i++) { const info = [], s = bot({ err: azar(i * 7919, k), info, coop }); g += s.fin == 'ganaste'; r.push(s.fin + JSON.stringify(info) + s.usos + s.rango()); } console.log(`${coop ? 'COOP' : 'SOLO'} ±${k * 1000}ms`, g + '/8', r.slice(0, 3).join(' | ')); } process.exit(); }
const ganan = (k, o = {}) => { let g = 0; for (let i = 1; i <= 10; i++) g += bot({ err: azar(i * 104729, k), ...o }).fin == 'ganaste'; return g; };
test('grilla y ventanas', () => { const g = new Grilla(88, 2.757); assert.ok(Math.abs(g.t(g.k(50)) - 50) < 1e-9); assert.equal(juzgar(.05), 'perfecto'); assert.equal(juzgar(-.1), 'bien'); assert.equal(juzgar(.14, 1, VENTANA.libre), null); });
test('el reloj no salta y descuenta latencia', () => { let ms = 0; const r = new Reloj(() => ms); r.lat = .04; let ant = -1; for (let i = 0; i < 600; i++) { ms = i * 16.67; const crudo = Math.floor(ms / 1000 / .0107) * .0107, t = r.leer(crudo); if (i > 60) { assert.ok(t > ant); assert.ok(Math.abs(t + .04 - ms / 1000) < .015); } ant = t; } });
test('zona muerta radial', () => { assert.deepEqual(radial(.1, .1), { x: 0, y: 0 }); const d = radial(1, 1); assert.ok(Math.hypot(d.x, d.y) <= 1.0001); });
test('de a dos se gana, y quietos se pierde', () => { assert.equal(bot({ coop: true }).fin, 'ganaste'); assert.ok(ganan(.08, { coop: true }) >= 8); for (const i of [1, 2, 3]) assert.equal(bot({ coop: true, desde: i }).fin, 'ganaste', 'fase ' + i); assert.equal(bot({ coop: true, cambia: 9 }).fin, 'ganaste'); assert.notEqual(bot({ coop: true, ataca: false, defiende: false }).fin, 'ganaste'); });
test('jugar en tiempo gana los tres rounds sin caer', () => { const s = bot(); assert.equal(s.fin, 'ganaste'); assert.ok(s.usos >= 1, 'usa el super'); });
test('un jugador humano bueno (±80 ms) gana', () => assert.ok(ganan(.08) >= 8));
test('muy fuera de tiempo pierde', () => assert.ok(ganan(.34) <= 2));
test('quedarse quieto pierde en el primer round', () => { const s = bot({ ataca: false, defiende: false }); assert.equal(s.fase, 0); assert.notEqual(s.fin, 'ganaste'); });
test('defenderse sin atacar pierde por tiempo', () => assert.equal(bot({ ataca: false }).fin, 'tiempo'));
test('atacar sin defenderse pierde', () => assert.equal(bot({ defiende: false }).fin, 'apagado'));
test('se puede reintentar cada fase', () => { for (const i of [1, 2, 3]) assert.equal(bot({ desde: i }).fin, 'ganaste', 'fase ' + i); });
test('no depende de los cuadros por segundo', () => { for (const dt of [1 / 30, 1 / 144]) assert.equal(bot({ dt }).fin, 'ganaste'); });
test('el salto dura un pulso', () => { const s = new Sim(); s.avanzar(s.tc(8) + .05); s.avanzar(s.t + .02, { x: 0, y: 1 }); const a = s.t; while (s.j.aire) s.avanzar(s.t + 1 / 120); assert.ok(Math.abs(s.t - a - s.g.p) < .04); });
test('cubrirse justo es parry y cubrirse antes es roce', () => { for (const [ant, ev] of [[.08, 'parry'], [.6, 'cubre']]) { const s = new Sim(); s.avanzar(s.tc(9) - ant); while (s.t < s.tc(9) + .1) s.avanzar(s.t + 1 / 60, { x: -Math.sign(s.c.x - s.j.x), y: 0 }); assert.ok(s.ev.some((e) => e.tipo == ev), ev); } });
test('la bola de humo rompe el casquillo', () => { const s = new Sim(); s.avanzar(s.tc(12) + s.g.p * 1.02, { x: 0, y: 0 }); s.vida = 100; s.j.inv = s.j.atur = -9; s.pulsar('B'); s.avanzar(s.t + .7); assert.ok(s.ev.some((e) => e.tipo == 'choque')); });
