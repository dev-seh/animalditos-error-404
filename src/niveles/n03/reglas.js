// 03 Galletita Tropicana: gigantes. A pisa (area), B sopla humo a los helicopteros. Los edificios caen con pisotones a tiempo.
import { Pelea, TIPOS } from '../../nucleo/pelea.js'; import { azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'GALLETITAS TROPICANAS', tipos: ['auto'], max: 2, cada: 4, ataque: '----|--x-' }, { c: 9, nombre: 'ESQUIVANDO LA CANA', tipos: ['auto', 'heli'], max: 4, cada: 2, ataque: '--x-|x---' }, { c: 24, nombre: 'LA FUERZA DE LOS PASOS', tipos: ['auto', 'tanque', 'heli'], max: 5, cada: 2, ataque: 'x-x-|--x-' }, { c: 31, nombre: 'ESTE ES EL CAMINO', tipos: ['auto', 'tanque', 'heli', 'heli'], max: 6, cada: 1, ataque: 'x-x-|x--x|x-x-|xx--' }];
export class Gigantes extends Pelea {
  extraArmar() { this.edif = this.edif ?? Array.from({ length: 9 }, (_, i) => ({ x: 4 + i * 4.2, hp: 3, f: azar(i + 4), n: i })); this.tam = [.75, 1, 1.18, 1.35][this.fase]; } alCambiar(f) { this.tam = [.75, 1, 1.18, 1.35][f]; this.emitir('crece'); }
  /** el patadon de Briz llega a los helicopteros */
  get pegaAire() { return !!this.quien; }
  get alcance() { return this.quien ? 4.2 : 2.7; }
  estilo(q, n) { return q ? `BRIZ: patadón largo que baja helicópteros (${n.A}) y nube que queda (${n.B})` : `SEH: pisotón alrededor (${n.A}) y bola que va lejos (${n.B})`; }
  tirar(e, q) { e.hp -= q == 'perfecto' ? 2 : 1; e.tocado = this.t; if (e.hp <= 0) { e.cae = this.t; this.puntos += 500; this.humo = Math.min(100, this.humo + 6); this.emitir('derrumbe', { x: e.x }); } }
  patear(t) { const { j } = this; if (this.t - j.golpe < this.g.p * .6) return; const q = this.juicio(t), c = this.cercanos()[0]; j.golpe = this.t; if (c) j.mira = Math.sign(c.x - j.x) || 1; const en = (e) => (e.x - j.x) * j.mira > -.6 && (e.x - j.x) * j.mira < 4.2, l = this.cercanos().filter(en), ed = this.edif.filter((e) => e.hp > 0 && en(e)); this.emitir('pison', { q, x: j.x + j.mira * 2, y: j.y }); if (q && (l.length || ed.length)) this.acierto(q); else if (!q) this.racha = 0; for (const e of l) this.herir(e, q == 'perfecto' ? 2.6 : q ? 1.7 : .25, q, 'patada'); if (q) for (const e of ed) this.tirar(e, q); }
  golpear(t) { if (this.quien) return this.patear(t); const { j } = this; if (this.t - j.golpe < .2) return; const q = this.juicio(t); j.golpe = this.t; this.emitir('pison', { q, x: j.x, y: j.y }); const l = this.cercanos(2.7, 1.5); if (q && (l.length || this.edif.some((e) => e.hp > 0 && Math.abs(e.x - j.x) < 2.6))) this.acierto(q); else if (!q) this.racha = 0; for (const e of l) this.herir(e, q == 'perfecto' ? 3 : q ? 2 : .25, q, 'A'); if (q) for (const e of this.edif) if (e.hp > 0 && Math.abs(e.x - j.x) < 2.6) this.tirar(e, q); }
  alCorrer(d) { for (const e of this.edif) { e.x -= d; if (e.x < -14) { e.x += 9 * 4.2; e.hp = 3; e.cae = null; e.n += 9; } } }
}
export const crear = (g, o) => new Gigantes(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? `${n.A}: pisotón en el pulso` : s.t < s.tc(7) ? 'Caminá y tirá edificios' : s.fase == 1 && s.t < s.tc(13) ? s.quien ? `Helicópteros: patadón con ${n.A}` : `Helicópteros: humo con ${n.B}` : '';
