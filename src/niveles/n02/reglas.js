// 02 N.D.S.: dos pantallas. A = Seh pega arriba. B = Briz salta abajo. Moverse junta hojas en las dos.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: "FALTAN 20 PA' LAS 4" }, { c: 11, nombre: 'PANTALLA DE ABAJO' }, { c: 21, nombre: 'LAS DOS A LA VEZ' }, { c: 35, nombre: 'BUSCANDO LA LLAVE' }, { c: 51, nombre: 'NÚMEROS DE SUERTE' }];
const P = [[2, 6, 'A---|--A-'], [6, 11, 'A-A-|A-AA'], [11, 15, 'B---|--B-'], [15, 21, 'B-B-|B-BB'], [21, 27, 'A-B-|AAB-'], [27, 35, 'A-B-|A-BB|AAB-|B-A-'], [35, 43, 'ABA-|B-AB|A-B-|BBA-'], [43, 51, 'AAB-|A-B-A-B-|BBA-|X---'], [51, 59, 'ABAB|A-B-|X-A-|AABB'], [59, 66, 'A-BAA-B-|ABAB|X-X-|ABAB']];
export class Nds extends Compas {
  partitura() { return [...patron(P).map(({ k, x }) => ({ k, b: x == 'X' ? 'AB' : x, antes: 4, lado: azar(k * 1.7) < .5 ? -1 : 1, f: azar(k) })), ...patron([[4, 65, '---o|o---|--o-']]).map(({ k }) => ({ k, hoja: 1, x: azar(k * 2.3) * 9 - 4.5, abajo: azar(k) < .5, antes: 4 }))]; }
  armar() { this.j = { x: 0, v: 0, mira: 1 }; this.saltoT = this.golpeT = -9; }
  mover(dt, mov) { const j = this.j; j.v += (mov.x * 5.5 - j.v) * (1 - Math.exp(-dt * 16)); j.x = clamp(j.x + j.v * dt, -4.6, 4.6); if (Math.abs(j.v) > .4) j.mira = Math.sign(j.v); }
  seguir(a) { if (a.hoja && !a.listo && Math.abs(this.t - a.t) < .3 && Math.abs(a.x - this.j.x) < .9) { a.listo = 1; a.fuera = 1; this.puntos += 150; this.humo = Math.min(100, this.humo + 3); this.emitir('hoja', { x: a.x, abajo: a.abajo }); } }
  libre(b) { if (b == 'A') this.golpeT = this.t; else this.saltoT = this.t; } alAcertar(a) { if (a.b != 'B') { this.golpeT = this.t; this.j.mira = a.lado; } if (a.b != 'A') this.saltoT = this.t; } alSuper() { for (const a of this.act) if (a.b && !a.listo) this.acertar(a, 'perfecto'); }
}
export const crear = (g, o) => new Nds(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(5) ? `Arriba: ${n.A} cuando la rata llega al aro` : s.t > s.tc(10) && s.t < s.tc(14) ? `Abajo: ${n.B} para saltar` : s.t > s.tc(20) && s.t < s.tc(23) ? '¡Ahora las dos a la vez!' : s.t > s.tc(45.5) && s.t < s.tc(46.6) ? `Fila doble: ${n.A} + ${n.B}` : '';
