// 09 Gloria: recital. El gallo canta un compas y repetis; el publico tira cosas (correrse); las ratas suben al escenario (A al pulso).
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'PRUEBA DE SONIDO' }, { c: 11, nombre: 'PRIMER TEMA' }, { c: 27, nombre: 'POGO' }, { c: 43, nombre: 'SUBEN LAS RATAS' }, { c: 59, nombre: 'OTRA, OTRA' }];
const FR = { a: 'A---A---', b: 'A-B-A---', c: 'A-A-B-B-', d: 'A-B-A-B-', e: 'A-AAB---', f: 'B-B-A-AA', g: 'AAB-AAB-', h: 'A-B-BBA-' };
const ES = [[3, 'a'], [5, 'b'], [7, 'a'], [9, 'b'], [12, 'b'], [14, 'c'], [18, 'd'], [20, 'c'], [24, 'e'], [28, 'd'], [32, 'e'], [36, 'f'], [40, 'd'], [44, 'e'], [50, 'g'], [54, 'f'], [60, 'g'], [62, 'h'], [66, 'h'], [68, 'd']], RAT = [[16, 18, 'A-A-'], [22, 24, 'A-A-|A-AA'], [30, 32, 'A-B-'], [38, 40, 'A-A-|ABA-'], [46, 50, 'A-B-|AAB-'], [52, 54, 'ABAB'], [56, 59, 'A-A-|AABB|ABAB'], [64, 66, 'ABAB|AABB'], [70, 72, 'ABAB|X---']], TOM = [[16, 18, '-t--'], [26, 27, 't-t-'], [34, 36, 't-t-|t-tt'], [42, 43, 't-t-'], [48, 50, '-t-t'], [64, 66, '-t-t']];
export class Recital extends Compas {
  partitura() { const r = []; for (const [c, f] of ES) { const g = { k: c * 4, canto: f, frase: patron([[c, c + 1, FR[f]]]), antes: 1, muere: this.g.t(c * 4 + 8.6) }; r.push(g); for (const n of patron([[c + 1, c + 2, FR[f]]])) r.push({ k: n.k, b: n.x, eco: 1, antes: 3, de: g }); } for (const n of patron(RAT)) r.push({ k: n.k, b: n.x == 'X' ? 'AB' : n.x, rata: 1, lado: azar(n.k * 1.7) < .5 ? -1 : 1, antes: 4 }); for (const n of patron(TOM)) r.push({ k: n.k, tom: 1, antes: 2, f: azar(n.k) }); return r; }
  get cambiable() { return !this.coop; }
  armar() { this.j = { x: 0, v: 0, mira: 1 }; this.onda = -9; this.publico = .5; } nacer(a) { if (a.canto) this.emitir('canto', { a }); if (a.tom) a.x = this.j.x; } costo(a) { return a.eco ? 7 : 11; }
  mover(dt, mov) { const j = this.j; j.v += (mov.x * 5.2 - j.v) * (1 - Math.exp(-dt * 18)); j.x = clamp(j.x + j.v * dt, -5, 5); this.publico += (clamp(this.racha / 24, .15, 1) - this.publico) * dt; }
  seguir(a) { if (a.tom) { if (this.t < a.t - this.g.p) a.x = this.j.x; if (!a.ya && this.t >= a.t) { a.ya = 1; if (Math.abs(a.x - this.j.x) < .8) this.danar(9, { x: a.x, tomate: 1 }); else { this.acierto('bien'); this.emitir('esquive', { q: 'bien' }); } } } }
  alSuper() { this.vida = Math.min(100, this.vida + 30); for (const a of this.act) if (a.b && !a.listo) this.acertar(a, 'perfecto'); } alAcertar(a) { this.ultN = { b: a.b, t: this.t }; }
}
export const crear = (g, o) => new Recital(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? `Escuchá al gallo y repetí: ${n.A} y ${n.B}` : s.t > s.tc(15.5) && s.t < s.tc(18) ? 'Ratas al pulso, y corréte de los tomates' : '';
