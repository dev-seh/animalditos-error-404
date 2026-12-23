// Niveles de apretar a tiempo: cada nota tiene t y boton ('A', 'B', 'AB' o 'x' = cualquiera). El nivel decide que significa.
// a.motivo dice por que se perdio: 'temprano' (dos veces), 'boton' (era el otro), 'doble' (falto uno) o nada (no se toco).
import { Juego } from './juego.js'; import { juzgar, VENTANA } from './ritmo.js';
export class Compas extends Juego {
  costo(a) { return 11; }
  correr(a) { if (a.b && !a.listo && this.t >= a.t + VENTANA.bien * this.holgura) { this.fallar(a, a.una ? 'doble' : null); this.perdida = a.una ? null : a; } this.seguir?.(a); }
  fallar(a, motivo = null) { a.motivo = motivo; a.listo = 'mal'; a.tf = this.t; this.racha = 0; const c = this.costo(a); if (c) { if (!this.danar(c, { a })) this.emitir('errada', { a }); } else { this.cuenta.mal++; this.emitir('errada', { a }); } this.alFallar?.(a); }
  acertar(a, q, err = null) { a.listo = q; a.th = this.t; this.desvio = err == null ? null : { err, q, t: this.t }; this.acierto(q); this.emitir('nota', { a, q }); this.alAcertar?.(a, q); }
  pulsar(b, t = this.t) {
    if (this.fin || (b != 'A' && b != 'B')) return; this.ultB = { b, t: this.t }; const otroT = this.ult[b == 'A' ? 'B' : 'A'] ?? -9; if (this.esSuper(b, t)) { this.alSuper?.(); return; }
    const w = VENTANA.bien * this.holgura, v = this.act.filter((a) => a.b && !a.listo && !a.bloqueada).sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t)), d = (a) => Math.abs(a.t - t), va = (n) => !this.puede || this.puede(n), mio = (n) => (n.b == b || n.b == 'x') && va(n);
    const doble = v.find((a) => a.b == 'AB' && d(a) <= w + .03); if (doble) { if (t - otroT < .14) this.acertar(doble, juzgar(t - doble.t, this.holgura * 1.25) ?? 'bien', t - doble.t); else doble.una = b; return; }
    const a = v.find((n) => mio(n) && d(n) <= w); if (a) return this.acertar(a, juzgar(t - a.t, this.holgura) ?? 'bien', t - a.t);
    if (!this.sinCastigo) {
      const temprano = v.find((n) => n.t > t && mio(n) && d(n) <= w + VENTANA.temprano), p = this.perdida;
      // llego tarde a la que se acaba de perder: ya se cobro, solo se avisa
      if (p && (p.b == b || p.b == 'x') && t - p.t < .3 && !(temprano && d(temprano) < t - p.t)) { this.perdida = null; this.libre?.(b, t); this.emitir('tarde', { a: p }); return; }
      // la primera vez se perdona y la nota sigue viva; la segunda se pierde, para que no convenga apretar sin parar
      if (temprano) { if (temprano.apuro) return this.fallar(temprano, 'temprano'); temprano.apuro = 1; this.racha = 0; this.libre?.(b, t); this.emitir('temprano', { a: temprano }); return; }
      const otra = v.find((n) => d(n) <= w && n.b != 'AB' && va(n)); if (otra) return this.fallar(otra, 'boton');
    }
    this.libre?.(b, t); this.emitir('aire', { b });
  }
}
