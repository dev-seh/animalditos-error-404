// 03 Galletita Tropicana: gigantes. La serie de Seh son pisotones (area), la de Briz llega a los helicopteros. Los edificios caen con golpes a tiempo.
import { Pelea, TIPOS } from '../../nucleo/pelea.js'; import { azar } from '../../nucleo/juego.js'; import { GOLPES } from '../../nucleo/golpes.js';
export const SEC = [{ c: 0, nombre: 'GALLETITAS TROPICANAS', tipos: ['auto'], max: 2, cada: 4, ataque: '----|--x-' }, { c: 9, nombre: 'ESQUIVANDO LA CANA', tipos: ['auto', 'heli'], max: 4, cada: 2, ataque: '--x-|x---' }, { c: 24, nombre: 'LA FUERZA DE LOS PASOS', tipos: ['auto', 'tanque', 'heli'], max: 5, cada: 2, ataque: 'x-x-|--x-' }, { c: 31, nombre: 'ESTE ES EL CAMINO', tipos: ['auto', 'tanque', 'heli', 'heli'], max: 6, cada: 1, ataque: 'x-x-|x--x|x-x-|xx--' }];
const P = { al: 2.7, alto: 1.5, todos: 1, dos: 1, quieto: 1 }, SERIE = [[{ k: 'pison', d: 1.4, emp: 3, ...P }, { k: 'patada', d: 1.5, emp: 6, ...P }, { k: 'pison', d: 1.4, emp: 3, ...P }, { k: 'planchazo', d: 2.2, emp: 6, alza: 1.2, fin: 1, ...P, al: 3.2 }], GOLPES[1].map((g) => ({ ...g, d: g.d * 1.5 }))];
export class Gigantes extends Pelea {
  extraArmar() { this.edif = this.edif ?? Array.from({ length: 9 }, (_, i) => ({ x: 4 + i * 4.2, hp: 3, f: azar(i + 4), n: i })); this.tam = [.75, 1, 1.18, 1.35][this.fase]; } alCambiar(f) { this.tam = [.75, 1, 1.18, 1.35][f]; this.emitir('crece'); }
  get golpes() { return SERIE[this.quien]; }
  /** Briz llega a los helicopteros */
  get pegaAire() { return !!this.quien; }
  get alcance() { return this.quien ? 4.2 : 2.7; }
  estilo(q, n) { return q ? `BRIZ: golpes largos que bajan helicópteros (${n.A}) y nube que queda (${n.B})` : `SEH: pisotones alrededor (${n.A}) y bola que va lejos (${n.B})`; }
  tirar(e, q) { e.hp -= q == 'perfecto' ? 2 : 1; e.tocado = this.t; if (e.hp <= 0) { e.cae = this.t; this.puntos += 500; this.humo = Math.min(100, this.humo + 6); this.emitir('derrumbe', { x: e.x }); } }
  /** los edificios que agarra el golpe; dice si habia alguno */
  deCostado(p, q) { const { j } = this, l = this.edif.filter((e) => e.hp > 0 && (this.quien ? (e.x - j.x) * j.mira > -.6 && (e.x - j.x) * j.mira < 4.2 : Math.abs(e.x - j.x) < 2.6)); if (p.quieto && p.k != 'patada') this.emitir('pison', { q, x: j.x, y: j.y, fin: p.fin }); if (q) for (const e of l) this.tirar(e, q); return l.length > 0; }
  alCorrer(d) { for (const e of this.edif) { e.x -= d; if (e.x < -14) { e.x += 9 * 4.2; e.hp = 3; e.cae = null; e.n += 9; } } }
}
export const crear = (g, o) => new Gigantes(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? `${n.A}: pisotón. En ritmo, se encadena` : s.t < s.tc(7) ? 'Caminá y tirá edificios' : s.fase == 1 && s.t < s.tc(13) ? s.quien ? `Helicópteros: manotazo con ${n.A}` : `Helicópteros: humo con ${n.B}` : '';
