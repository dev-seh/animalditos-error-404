// Pelea con aire y amagues (la del 01). Se pega cuando uno quiere: a tiempo se encadena la serie, y ademas hay que leer al malo: amaga, y cuando se tira hay una ventana para la contra, caiga donde caiga el pulso.
// Los pulmones ponen el limite: pegar a tiempo no cansa; fuera de ritmo y con humo se gasta aire, y si se vacian, tos. Seh y Briz tienen los suyos; el que descansa se recupera.
import { Pelea, AREA } from './pelea.js'; import { clamp } from './juego.js'; import { COSTO } from './golpes.js';
export const AIRE = { A: [.15, .24], B: [.34, .34], vuelve: .55, espera: .3, tos: 1 };
export class PeleaSuelta extends Pelea {
  get suelta() { return true; }
  iniciar() { this.ataques = { bien: 0, mal: 0 }; }
  armar(i) { this.pulmones = [0, 1].map(() => ({ aire: 1, tos: -9, uso: -9 })); super.armar(i); }
  get pulmon() { return this.pulmones[this.quien]; }
  get tose() { return this.t < this.pulmon.tos; }
  /** segundos antes del golpe en que se lo puede agarrar de contra */
  get abre() { return .42 * this.holgura; }
  abierto(e) { return !!e.atk && e.atk.t - this.t < this.abre; }
  fuerza(q) { return q == 'perfecto' ? 1.5 : q ? 1.25 : 1; }
  acierto(q, extra, k) { if (this.enB && !this.blanco()) return; super.acierto(q, extra, k); }
  soplar(t) { this.enB = 1; try { super.soplar(t); } finally { this.enB = 0; } }
  pulsar(b, t = this.t) {
    if (this.tose && !(this.junto(b, t) && this.humo >= COSTO)) { this.ult[b] = t; this.j[b == 'A' ? 'toque' : 'toqueB'] = this.t; /* machacar mientras tose tambien es machacar */ return; } const { j, pulmon: p } = this, g = j.golpe, o = j.bola; super.pulsar(b, t); if (j.esp || j.golpe === g && j.bola === o) return;
    if (b == 'A' && j.g.q) return; p.uso = this.t; p.aire -= AIRE[b][this.quien]; if (p.aire <= 0) { p.aire = 0; p.tos = this.t + AIRE.tos; j.combo = 0; this.racha = 0; this.emitir('tos', { x: j.x, y: j.y }); }
  }
  mover(dt, mov) { for (const p of this.pulmones) if (this.t > p.uso + AIRE.espera) p.aire = Math.min(1, p.aire + AIRE.vuelve * dt); super.mover(dt, mov); }
  /** pegarle mientras amaga no lo frena: hay que agarrarlo cuando se tira, con el remate o con la bola grande */
  corta(e, q, como, contra) { const c = contra || como != 'A' || !!q && !!this.pega?.fin; if (c && como != 'super' && como != 'especial') this.ataques.bien++; return c; }
  /** amaga de lejos y se tira al lugar donde estabas: corriendose, erra */
  destino(e, r, o, lado) { if (r < this.abre) return e.atk.a ??= { x: o.x + lado * 1.1, y: o.y }; return { x: o.x + lado * 2.9, y: o.y }; }
  danar(n, d) { const s = super.danar(n, d); if (s) this.ataques.mal++; return s; }
  emitir(tipo, d) { if (tipo == 'esquive') this.ataques.bien++; super.emitir(tipo, d); }
  /** el rango sale de los ataques que te hicieron: parados o esquivados contra recibidos */
  rango() { const { bien, mal } = this.ataques, p = bien + mal ? bien / (bien + mal) : 1; return this.caidas == 0 && p > .85 ? 'S' : p > .72 ? 'A' : p > .55 ? 'B' : 'C'; }
}
export { AREA, clamp };
