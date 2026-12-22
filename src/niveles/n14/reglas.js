// 14 Alhajas: robo. El mundo avanza solo; los laseres prenden y apagan con el pulso. A agarra joyas, B (o abajo) se agacha para los laseres altos.
import { Juego, clamp, azar } from '../../nucleo/juego.js'; import { NADA } from '../../nucleo/dos.js';
export const SEC = [{ c: 0, nombre: 'POR LA VENTANA', v: 1.1, cada: 6 }, { c: 11, nombre: 'LA VIDRIERA', v: 1.3, cada: 4.6 }, { c: 23, nombre: 'FUMO Y HAGO LUZ', v: 1.5, cada: 4 }, { c: 35, nombre: 'MIS DOS HUEVOS SON ALHAJAS', v: 1.7, cada: 3.6 }];
export class Robo extends Juego {
  get cambiable() { return true; }
  get cuerpos() { return true; }
  armar() { this.j = { x: -4, y: -3.7, vx: 0, vy: 0, mira: 1, ag: false, mano: -9, bT: false }; if (this.coop) this.js = [this.j, { ...this.j, x: -5.4, y: -3.2 }]; this.av = this.av ?? 0; this.cosas = []; this.prox = 8; this.nJ = 0; this.botin = this.botin ?? 0; this.usaHumo = true; }
  /** prendido? los pares laten en 1 y 3, los impares en 2 y 4. Avisan un poco antes */
  on(l, t = this.t) { const k = this.g.k(t); if (l.tipo == 'alto') return true; const f = ((k + (l.par ? 0 : 1)) % 2 + 2) % 2; return f < 1.0; }
  moverJ(dt, mov, d) {
    const { j } = this, k = 1 - Math.exp(-dt * 18); j.ag = j.bT || mov.y < -.75; const v = j.ag ? 2.6 : 5.2; j.vx += (mov.x * v - j.vx) * k; j.vy += (mov.y * 3.4 - j.vy) * k; if (Math.abs(j.vx) > .3) j.mira = Math.sign(j.vx); j.x = clamp(j.x + j.vx * dt - d, -7, 6.4); j.y = clamp(j.y + j.vy * dt, -4.6, -2.9); if (j.x <= -6.9 && !this.enSuper) { j.x = -5; this.danar(8, { x: j.x }); }
  }
  mover(dt, mov) {
    const { t } = this, s = this.s, d = t > this.dur - 4 ? 0 : s.v * dt; this.av += d; this.prox -= d; for (const i of this.indices) this.como(i, () => this.moverJ(dt, i ? mov.dos ?? NADA : mov, d));
    if (this.prox <= 0 && t < this.dur - 9) { const n = ++this.nJ + this.fase * 31, a = azar(n * 1.7), alto = this.fase > 0 && a < .3; this.cosas.push({ tipo: alto ? 'alto' : 'laser', x: 10, par: n % 2, id: n }); this.cosas.push({ tipo: 'joya', x: 10 + s.cada * .5, y: -4.4 + azar(n * 2.9) * 1.4, q: Math.floor(azar(n) * 5), id: n }); this.prox = s.cada; }
    for (const c of this.cosas) { c.x -= d; if (c.tipo != 'joya' && !this.enSuper) for (const i of this.indices) this.como(i, () => { const { j } = this, toca = Math.abs(c.x - j.x) < .32; if (toca && this.on(c) && !(c.tipo == 'alto' && j.ag)) { if (this.danar(14, { x: j.x, laser: 1 })) { j.x = clamp(c.x - 1.3, -6.5, 6.4); j.vx = 0; } } else if (!c['paso' + i] && j.x > c.x + .35) { c['paso' + i] = 1; this.acierto(c.tipo == 'alto' ? 'bien' : 'perfecto'); this.emitir('esquive', { q: 'perfecto' }); } }); } this.cosas = this.cosas.filter((c) => c.x > -9.5 && !c.fuera);
  }
  pulsar(b, t = this.t) { if (this.fin) return; if (b == 'B') this.j.bT = true; if (this.esSuper(b, t)) return; if (b == 'A') { const { j } = this, c = this.cosas.find((c) => c.tipo == 'joya' && Math.hypot(c.x - j.x, (c.y - j.y) * 1.2) < 1.35); j.mano = this.t; if (!c) { this.emitir('aire', { b }); return; } const q = this.juicio(t); c.fuera = 1; this.botin++; if (q) this.acierto(q, 2); else this.puntos += 80; this.emitir('joya', { q, x: c.x, y: c.y }); } } soltar(b) { if (b == 'B') this.j.bT = false; }
}
export const crear = (g, o) => new Robo(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(4) ? 'Los láseres laten: cruzá cuando se apagan' : s.t < s.tc(8) ? `${n.A} en el pulso: manotear joyas` : s.fase == 1 && s.t < s.tc(16) ? `Láser alto: mantené ${n.B} y pasá agachado` : '';
