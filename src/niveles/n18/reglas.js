// 18 Lowrider: persecucion en tres carriles. A salta la trompa (conos), B salta la cola (te chocan de atras), A+B salto total (barricada). Cambiar de carril tambien esquiva.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'SUENA CYPRESS' }, { c: 13, nombre: 'LOS OJOS QUE ME EXPLOTAN' }, { c: 29, nombre: 'HIDRÁULICOS' }, { c: 45, nombre: 'ME FALTA MI LOWRIDER' }, { c: 61, nombre: 'PANTALLA FINAL' }];
export const CARR = [-2.9, -3.75, -4.6];
const P = [[2, 6, 'A---|--A-'], [6, 13, 'B---|A---|--B-|A-A-'], [13, 21, 'A-B-|A-A-|B---|X---'], [21, 29, 'A-B-|AAB-|X---|B-A-'], [29, 37, 'ABA-|X-A-|B-B-|A-AB'], [37, 45, 'X---|A-B-|AABB|X-X-'], [45, 53, 'A-AB|X-B-|ABAB|A-X-'], [53, 61, 'AAB-|X-X-|BBA-|A-A-B-X-'], [61, 70, 'ABAB|X-AB|A-X-|AABB'], [70, 82, 'ABAB|X-X-|A-A-B-X-|XAXB']];
export class Lowrider extends Compas {
  partitura() { return [...patron(P).map(({ k, x }) => ({ k, b: x == 'X' ? 'AB' : x, antes: 4, f: azar(k * 1.3), carr: null })), ...patron([[3, 80, '-h--|---h|-h-h']]).map(({ k }) => ({ k: k + .5, hoja: 1, carr: Math.floor(azar(k * 1.9) * 3), antes: 4 }))]; }
  armar() { this.carr = 1; this.y = CARR[1]; this.trompa = this.cola2 = -9; this.choques = 0; } nacer(a) { if (a.b == 'A' && !a.hoja) a.carr = this.carr; } costo(a) { return a.b == 'AB' ? 15 : 11; }
  mover(dt, mov) { const d = Math.abs(mov.y) > .5 ? -Math.sign(mov.y) : 0; if (d && d != this.da) { this.carr = clamp(this.carr + d, 0, 2); this.emitir('carril'); } this.da = d; this.y += (CARR[this.carr] - this.y) * (1 - Math.exp(-dt * 13)); }
  /** el cono solo molesta si seguis en su carril */
  fallar(a) { if (a.b == 'A' && a.carr != this.carr) { a.listo = 'bien'; a.esq = 1; this.puntos += 50; return; } super.fallar(a); } puede(a) { return !(a.b == 'A' && a.carr != this.carr); }
  seguir(a) { if (a.hoja && !a.ya && this.t >= a.t) { a.ya = 1; if (a.carr == this.carr) { a.fuera = 1; this.puntos += 200; this.humo = Math.min(100, this.humo + 4); this.emitir('hoja', {}); } } }
  libre(b) { if (b == 'A') this.trompa = this.t; else this.cola2 = this.t; } alAcertar(a) { if (a.b != 'B') this.trompa = this.t; if (a.b != 'A') this.cola2 = this.t; if (a.b != 'A') this.choques++; } alSuper() { for (const a of this.act) if (a.b && !a.listo) { this.acertar(a, 'perfecto'); } }
}
export const crear = (g, o) => new Lowrider(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(5) ? `Conos: ${n.A} salta la trompa` : s.t < s.tc(9) ? `Te chocan de atrás: ${n.B} salta la cola` : s.t > s.tc(14.5) && s.t < s.tc(17.2) ? `Barricada: ${n.A} + ${n.B}` : s.t > s.tc(17.2) && s.t < s.tc(20) ? 'Arriba y abajo: carriles y hojas' : '';
