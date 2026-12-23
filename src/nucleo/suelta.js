// Pelea sin compas: se pega cuando uno quiere y todos los golpes valen. Lo que se mide es leer al malo: amaga, y cuando se tira hay una ventana para la contra.
// Los pulmones ponen el limite: cada bocanada gasta aire y, si se vacian, tos. Seh y Briz tienen los suyos; el que descansa se recupera.
// Para pasar otro nivel de pelea a este modo alcanza con extender PeleaSuelta en vez de Pelea.
import { Pelea, AREA } from './pelea.js'; import { clamp } from './juego.js';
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
  juicio() { this.desvio = null; return !this.enB && this.cercanos().slice(0, 1).some((e) => this.abierto(e)) ? 'perfecto' : 'bien'; }
  fuerza(q) { return q == 'perfecto' ? 1.5 : 1; }
  acierto(q, extra) { if (this.enB && !this.blanco()) return; super.acierto(q, extra); }
  soplar(t) { this.enB = 1; try { super.soplar(t); } finally { this.enB = 0; } }
  pulsar(b, t = this.t) {
    if (this.tose && this.humo < 100) return; const { j, pulmon: p } = this, g = j.golpe, o = j.bola; super.pulsar(b, t); if (j.golpe === g && j.bola === o) return;
    p.uso = this.t; p.aire -= AIRE[b][this.quien]; if (p.aire <= 0) { p.aire = 0; p.tos = this.t + AIRE.tos; j.combo = 0; this.racha = 0; this.emitir('tos', { x: j.x, y: j.y }); }
  }
  mover(dt, mov) { for (const p of this.pulmones) if (this.t > p.uso + AIRE.espera) p.aire = Math.min(1, p.aire + AIRE.vuelve * dt); super.mover(dt, mov); }
  /** pegarle mientras amaga no lo frena: hay que agarrarlo cuando se tira, o con la bola grande */
  corta(e, q, como, contra) { const c = contra || como != 'A' && como != 'bocanada'; if (c && como != 'super') this.ataques.bien++; return c; }
  /** amaga de lejos y se tira al lugar donde estabas: corriendose, erra */
  destino(e, r, o, lado) { if (r < this.abre) return e.atk.a ??= { x: o.x + lado * 1.1, y: o.y }; return { x: o.x + lado * 2.9, y: o.y }; }
  danar(n, d) { const s = super.danar(n, d); if (s) this.ataques.mal++; return s; }
  emitir(tipo, d) { if (tipo == 'esquive') this.ataques.bien++; super.emitir(tipo, d); }
  /** el rango sale de los ataques que te hicieron: parados o esquivados contra recibidos */
  rango() { const { bien, mal } = this.ataques, p = bien + mal ? bien / (bien + mal) : 1; return this.caidas == 0 && p > .85 ? 'S' : p > .72 ? 'A' : p > .55 ? 'B' : 'C'; }
}
export { AREA, clamp };
