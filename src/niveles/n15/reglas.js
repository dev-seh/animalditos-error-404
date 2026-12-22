// 15 El velon: beat em up a oscuras. La luz se gasta; los golpes a tiempo la agrandan. El finado se hace el muerto y agarra (g).
import { Pelea } from '../../nucleo/pelea.js'; import { clamp } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'EL VELORIO', tipos: ['fantasma'], max: 2, cada: 4, ataque: '----|--x-' }, { c: 16, nombre: 'TRANSPIRO EL CORAZÓN', tipos: ['fantasma', 'rata'], max: 4, cada: 3, ataque: '--x-|x---' }, { c: 33, nombre: 'EL FINADO', tipos: ['fantasma', 'rata'], max: 4, cada: 3, ataque: 'x-x-|g---|--x-|x---' }, { c: 50, nombre: 'CAFÉ CON TÍAS', tipos: ['fantasma', 'chancho', 'rata'], max: 5, cada: 2, ataque: 'x-x-|x---|g-x-|--x-' }, { c: 72, nombre: 'HAGO QUE EL VELÓN ARDA', tipos: ['chancho', 'fantasma'], max: 6, cada: 2, ataque: 'x-x-|xg--|x-x-|x--x' }];
/** compases del estribillo, sacados de la letra: ahi el velon arde solo */
export const ESTRIBILLO = [[16.3, 20.3], [36.3, 40.5], [72.5, 82]];
export class Velon extends Pelea {
  extraArmar() { this.luz = 1; this.fin2 = null; }
  cada(dt) { const c = this.g.k(this.t) / 4; this.arde = ESTRIBILLO.some(([a, b]) => c >= a && c < b); this.luz = clamp(this.luz + dt * (this.arde ? .3 : this.fase ? -.085 : -.04), .16, 1.15); const f = this.fin2; if (f) { if (!f.ya && this.t >= f.t) { f.ya = 1; this.emitir('manotazo', { x: f.x, y: f.y }); this.barrer((j) => Math.abs(j.x - f.x) < 1.2 && Math.abs(j.y - f.y) < .75, 16, { x: f.x }); } else if (!f.ya && this.t < f.t - this.g.p * .75) { const j = this.js?.[f.pj] ?? this.j; f.x = j.x; f.y = j.y; } if (this.t > f.t + .5) this.fin2 = null; } }
  especial(x, k) { if (x == 'g') { this.fin2 = { pj: this.turno, t: this.g.t(k), x: this.j.x, y: this.j.y, nace: this.t }; this.emitir('aviso', { t0: this.g.t(k) }); this.emitir('finado'); } } alCorrer(d) { if (this.fin2) this.fin2.x -= d; }
  enGolpe(e, q) { if (q) this.luz = Math.min(1.15, this.luz + (q == 'perfecto' ? .13 : .07)); }
  soplar(t) { const q = this.juicio(t); super.soplar(t); if (q) this.luz = Math.min(1.15, this.luz + .05); }
}
export const crear = (g, o) => new Velon(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(5) ? `Las bocanadas a tiempo (${n.A}) avivan el velón` : s.fase == 2 && s.t < s.tc(38) ? 'El finado no está tan finado: corréte del círculo' : s.arde ? '¡El velón arde! Aprovechá la luz' : '';
