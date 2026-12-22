// Niveles de apretar a tiempo: cada nota tiene t y boton ('A', 'B', 'AB' o 'x' = cualquiera). El nivel decide que significa.
import { Juego } from './juego.js'; import { juzgar, VENTANA } from './ritmo.js';
export class Compas extends Juego {
  costo(a) { return 11; }
  correr(a) { if (a.b && !a.listo && this.t >= a.t + VENTANA.bien * this.holgura) this.fallar(a); this.seguir?.(a); }
  fallar(a) { a.listo = 'mal'; a.tf = this.t; this.racha = 0; const c = this.costo(a); if (c) { if (!this.danar(c, { a })) this.emitir('errada', { a }); } else { this.cuenta.mal++; this.emitir('errada', { a }); } this.alFallar?.(a); }
  acertar(a, q) { a.listo = q; a.th = this.t; this.acierto(q); this.emitir('nota', { a, q }); this.alAcertar?.(a, q); }
  pulsar(b, t = this.t) {
    if (this.fin || (b != 'A' && b != 'B')) return; this.ultB = { b, t: this.t }; const otroT = this.ult[b == 'A' ? 'B' : 'A'] ?? -9; if (this.esSuper(b, t)) { this.alSuper?.(); return; }
    const w = VENTANA.bien * this.holgura, v = this.act.filter((a) => a.b && !a.listo && !a.bloqueada).sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t)), d = (a) => Math.abs(a.t - t);
    const doble = v.find((a) => a.b == 'AB' && d(a) <= w + .03); if (doble) { if (t - otroT < .14) this.acertar(doble, juzgar(t - doble.t, this.holgura * 1.25) ?? 'bien'); return; }
    const a = v.find((n) => (n.b == b || n.b == 'x') && d(n) <= w && (!this.puede || this.puede(n))); if (a) return this.acertar(a, juzgar(t - a.t, this.holgura) ?? 'bien');
    const temprano = v.find((n) => n.t > t && n.t - t < .2 && (n.b == b || n.b == 'x')); if (temprano || v.some((n) => d(n) <= w && n.b != 'AB' && (!this.puede || this.puede(n)))) { const m = temprano ?? v[0]; if (!this.sinCastigo) return this.fallar(m); }
    this.libre?.(b, t); this.emitir('aire', { b });
  }
}
