// node tests/bots.mjs 01,02 (con Seh y con Briz)   mide si cada nivel se gana jugando a tiempo y se pierde a destiempo
import fs from 'fs'; import { azar, jugador } from './jugador.mjs'; export { azar };
export const G = JSON.parse(fs.readFileSync(new URL('../data/niveles/grillas.json', import.meta.url)));
export function jugar(id, crear, { err = () => 0, desde = 0, dt = 1 / 60, quieto = false, dif = 1, hasta = 1e9, quien = 0, cambia = 0, coop = false, solo = null, largo = null } = {}) {
  let kC = cambia; const s = crear(largo ?? G[id], { dif, quien, coop }), P = (b) => s.pulsar(b, s.t), J = coop ? pareja(id, err, solo) : jugador(id, err); if (desde) s.desde(desde);
  while (!s.fin && s.t < Math.min(hasta, G[id].dur + 5)) { if (cambia && s.g.k(s.t) > kC) { kC += cambia; s.cambiar(); } s.avanzar(s.t + dt, quieto ? { x: 0, y: 0 } : J(s, P)); s.ev.length = 0; } return s;
}
/** dos jugadores simulados; solo = 0 o 1 deja quieto al otro */
export function pareja(id, err, solo = null) { const J = [jugador(id, err), jugador(id, err)], N = { x: 0, y: 0 }; return (s) => { if (!s.js) return J[0](s, (b) => { const i = b == 'B' ? 1 : 0; if (solo == null || solo == i) s.pulsarDe(i, b, s.t); }); const m = [0, 1].map((i) => solo != null && solo != i ? N : s.como(i, () => J[i](s, (b) => s.pulsar(b, s.t)))); return { ...m[0], dos: s.cuerpos ? m[1] : N }; }; }
export const NIV = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '18', '19'];
export const cargar = async (id) => (await import(`../src/niveles/n${id}/reglas.js`)).crear;
if (process.argv[1]?.endsWith('bots.mjs')) for (const quien of [0, 1, 2]) for (const id of process.argv[2] ? process.argv[2].split(',') : NIV) { const c = await cargar(id), o = []; for (const k of [0, .07, .14, .24, .34]) { let g = 0, v = 0, f = []; for (let i = 1; i <= 5; i++) { const s = jugar(id, c, { err: azar(i * 7919, k), quien: quien % 2, coop: quien == 2 }); g += s.fin == 'ganaste'; v += s.vida / 5; f.push(s.fin == 'ganaste' ? s.rango() : s.fase); } o.push(`±${k * 1000}: ${g}/5 v${v.toFixed(0)} ${f.join('')}`); } const q = jugar(id, c, { quieto: true, coop: quien == 2 }); console.log(id, ['SEH ', 'BRIZ', 'COOP'][quien], o.join(' | '), '| quieto', q.fin, 'f' + q.fase); }
