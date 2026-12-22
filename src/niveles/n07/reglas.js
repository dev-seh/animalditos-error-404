// 07 Dr Pepa: bajada en bicicleta. A salta, B agacha la cabeza, mantener A en las lomas largas plancha en el aire. Arriba y abajo juntan estrellas.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: '16:20 HS' }, { c: 9, nombre: 'SIENTO QUE LEVITO' }, { c: 20, nombre: 'VOLVERME AL INFINITO' }, { c: 31, nombre: 'NOS HICIMOS LOS VIAJES' }];
const P = [[2, 9, 'A---|--A-|B---|--B-'], [9, 20, 'A-A-|B---|A-B-|A-AA'], [20, 31, 'A-B-|A-A-A---|B-B-|ABA-'], [31, 41, 'A-AB|A-A-B-A-|ABAB|X---']];
export class Bici extends Compas {
  partitura() { return [...patron(P).map(({ k, x }) => ({ k, b: x == 'X' ? 'AB' : x, antes: 4, f: azar(k) })), ...patron([[3, 41, '-e-e|e-e-']]).map(({ k }) => ({ k: k + .5, e: 1, y: Math.round(azar(k * 2.1) * 2) - 1, antes: 4 }))]; }
  armar() { this.j = { y: 0 }; this.saltoT = this.agachaT = -9; } costo() { return 12; }
  mover(dt, mov) { this.j.y = clamp(this.j.y + mov.y * 3.4 * dt, -1, 1); if (!mov.y) this.j.y += (Math.round(this.j.y) - this.j.y) * (1 - Math.exp(-dt * 6)); }
  seguir(a) { if (a.e && !a.ya && Math.abs(this.t - a.t) < .08) { a.ya = 1; if (Math.abs(this.j.y - a.y) < .55) { a.fuera = 1; this.puntos += 200; this.humo = Math.min(100, this.humo + 3); this.emitir('hoja', {}); } } }
  libre(b) { if (b == 'A') this.saltoT = this.t; else this.agachaT = this.t; } alAcertar(a) { if (a.b != 'B') this.saltoT = this.t; else this.agachaT = this.t; } alSuper() { for (const a of this.act) if (a.b && !a.listo) this.acertar(a, 'perfecto'); }
}
export const crear = (g, o) => new Bici(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? `Mirá a la doctora: salta antes que vos. ${n.A}: saltar` : s.t < s.tc(6.5) ? `Ramas: ${n.B} para agacharte` : s.t < s.tc(9) ? 'Arriba y abajo: juntá estrellas' : '';
