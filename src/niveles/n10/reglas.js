// 10 Piu avanti: carrera por los techos. A salta, B se desliza. Las frenadas te acercan a la cana, no te matan de una.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'NO TE DES POR VENCIDO' }, { c: 13, nombre: 'NI AUN VENCIDO' }, { c: 24, nombre: 'COMO EL ROBLEDAL' }];
const P = [[2, 7, 'A---|B---|A-A-|B---'], [7, 13, 'A-B-|A-A-|B-A-'], [13, 24, 'A-AB|A-B-|AAB-|B-BA'], [24, 34, 'ABA-|A-A-B-A-|ABAB|AAB-']];
export class Techos extends Compas {
  partitura() { return [...patron(P).map(({ k, x }) => ({ k, b: x, antes: 4, f: azar(k * 1.1) })), ...patron([[3, 34, '-h-h|-h--']]).map(({ k }) => ({ k: k + .5, hoja: 1, alto: azar(k) < .5, antes: 4 }))]; }
  get cambiable() { return !this.coop; }
  armar() { this.saltoT = this.barreT = -9; this.usaHumo = true; } costo() { return 9; }
  mover(dt, mov) { if (this.coop) return; const d = mov.y > .6 ? 'A' : mov.y < -.6 ? 'B' : 0; if (d && d != this.da) this.pulsar(d); this.da = d; }
  get salto() { const q = (this.t - this.saltoT) / (this.g.p * .95); return q > 0 && q < 1 ? 4 * q * (1 - q) : 0; }
  seguir(a) { if (a.hoja && !a.ya && this.t >= a.t) { a.ya = 1; if (a.alto == this.salto > .3) { a.fuera = 1; this.puntos += 150; this.humo = Math.min(100, this.humo + 3); this.emitir('hoja', {}); } } }
  libre(b) { if (b == 'A') this.saltoT = this.t; else this.barreT = this.t; } alAcertar(a) { this.libre(a.b); } alSuper() { for (const a of this.act) if (a.b && !a.listo) this.acertar(a, 'perfecto'); }
}
export const crear = (g, o) => new Techos(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(3) ? `${n.A} o arriba: saltar` : s.t < s.tc(5) ? `${n.B} o abajo: deslizarse` : '';
