// 11 Modo zen-cillo: respirar. Mantener A (o arriba) sube, soltar baja. Seguir el camino de luces. B: "om" que espanta pensamientos.
import { Juego, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'INHALÁ' }, { c: 15, nombre: 'EXHALÁ' }, { c: 31, nombre: 'ENTRE EL CORAZÓN Y LA MENTE' }, { c: 47, nombre: 'LA VIDA ES LO QUE PASA' }];
export class Zen extends Juego {
  /** altura del camino: una respiracion cada 2 compases, mas onda despues */
  camino(k) { const c = k / 4, a = c < 15 ? 1.7 : 2.1; return -a * Math.cos(c * Math.PI) * (c < 31 ? 1 : .75) + (c >= 31 ? Math.sin(c * Math.PI * 2) * .7 : 0); }
  partitura() { const r = []; for (let k = 8; k < 63 * 4; k++) { if (k % 2 == 0 || k >= 31 * 4) r.push({ k, luz: 1, y: this.camino(k), antes: 5 }); if (k >= 15 * 4 && k % 16 == 11) r.push({ k, pen: 1, y: this.camino(k) + (azar(k) < .5 ? -.3 : .3), antes: 5, n: Math.floor(azar(k * 1.7) * 8) }); } return r; }
  armar() { this.y = this.camino(this.g.k(this.t)); this.v = 0; this.a = false; this.om = -9; this.calma = .5; this.usaHumo = false; }
  mover(dt, mov) { const s = this.a || mov.y > .4; this.sube = s; const o = s ? 3.3 : -3.3; this.v += (o - this.v) * (1 - Math.exp(-dt * 5.5)); this.y = clamp(this.y + this.v * dt, -3.3, 3.2); }
  correr(a) { if (a.ya || this.t < a.t) return; a.ya = 1; const d = Math.abs(a.y - this.y); if (a.luz) { if (d < 1.05) { this.acierto(d < .55 ? 'perfecto' : 'bien', .5); a.tomada = this.t; this.calma = Math.min(1, this.calma + .03); this.vida = Math.min(100, this.vida + 1); this.emitir('luz', { n: a.k }); } else { this.cuenta.mal++; this.racha = 0; this.calma = Math.max(0, this.calma - .06); this.vida -= 3.2 * this.dif; if (this.vida <= 0) { this.vida = 0; this.fin = 'apagado'; this.caidas++; this.emitir('apagado'); } } } if (a.pen && d < 1 && !a.ida) this.danar(10, { x: -3 }); }
  pulsar(b, t = this.t) { if (this.fin) return; if (b == 'A') { this.a = true; this.emitir('inhala'); } if (b == 'B' && this.t - this.om > this.g.p) { const q = this.juicio(t); this.om = this.t; this.emitir('om', { q }); const w = q ? 3.2 : 1; for (const a of this.act) if (a.pen && !a.ida && a.t - this.t < this.g.p * w && a.t > this.t) { a.ida = this.t; this.puntos += 400; if (q) this.acierto(q); } } } soltar(b) { if (b == 'A') this.a = false; }
}
export const crear = (g, o) => new Zen(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? `Mantené ${n.A}: inhalás y subís. Soltá: bajás` : s.fase == 1 && s.t < s.tc(19) ? `Pensamientos: ${n.B} para decir "om"` : '';
