import { Vista, paso } from '../../motor/vista.js'; import { clamp, lerp, back, twos } from '../../motor/lib.js';
const YA = .72, YB = -3.72, E = .5;
export default class extends Vista {
  armar() { this.capas([['ds', 0]]); this.capas([['dsMarco', 0]], 150); this.pus('rata', 6, 30); this.seh = this.pu('seh', 40); this.briz = this.pu('briz', 40); this.objs('cono', 7, 35); this.objs('pantalla', 1, 160, .4); }
  alEvento(e) { const s = this.sim; if (e.tipo == 'nota') { if (e.a.b != 'B') { this.pum(s.j.x + e.a.lado * 1.1, YA + 1.3, 4); this.sac(.15); } this.cartel(e.q, s.j.x, e.a.b == 'B' ? YB + 3 : YA + 3); } if (e.tipo == 'hoja') this.pum(e.x, (e.abajo ? YB : YA) + 1.2, 2); }
  dibujar(t, dt) {
    this.limpiar(); const { sim } = this, { j, g } = sim, p = g.p, l = this.lat, a = clamp(Math.abs(j.v) / 4), w = paso(t, a), go = clamp(1 - (t - sim.golpeT) / .22), sa = clamp((t - sim.saltoT) / (p * .8)), h = sa < 1 ? 4 * sa * (1 - sa) * 1.35 : 0, he = t < sim.inv - .4;
    this.seh.visible = this.briz.visible = true; this.actuar(this.seh, { x: j.x + go * j.mira * .25, y: YA + w.dy + l * .04, s: E, flip: j.mira < 0, aR: go ? 1.8 : .7 + w.aR * a, aL: w.aL, lL: w.lL, lR: w.lR, brow: .3, mouth: he ? 'O' : go ? 'E' : undefined }); this.actuar(this.briz, { x: j.x, y: YB + h + w.dy, s: E, flip: j.mira < 0, aR: h ? 2.4 : w.aR, aL: h ? -2.4 : w.aL, lL: h ? -.6 : w.lL, lR: h ? .6 : w.lR, mouth: he ? 'O' : h ? 'A' : undefined });
    for (const n of sim.act) { const q = (n.t - t) / p; if (n.hoja) { if (q < 3 && !n.listo) this.saca('hoja', n.x, (n.abajo ? YB : YA) + .9 + Math.max(0, q) * 1.1, .55, t * 2); continue; }
      const v = t - (n.th ?? 99); if (n.b != 'B') { const r = this.sacaPu('rata'); if (r) { const x = j.x + n.lado * (1.15 + Math.max(0, q) * 1.55), mu = n.th ? v : 0; if (Math.abs(x) < 6.6 || mu) this.actuar(r, { x: x + (mu ? n.lado * mu * 9 : 0), y: YA + (mu ? mu * 5 : paso(t).dy), s: .42, flip: n.lado > 0, r: mu ? n.lado * -mu * 10 : 0, ...(mu ? {} : { lL: paso(t).lL, lR: paso(t).lR }), aR: q < 1 ? 2.4 : .3, mouth: mu ? 'O' : 'E', brow: .4 }); else r.visible = false; if (!n.listo && Math.abs(x) < 5.6 && q > -.2) this.boton(n.b == 'AB' ? 'AB' : 'A', x, YA + 2.45, .42, n.t); } }
      if (n.b != 'A') { const x = j.x + q * 2.1; if (Math.abs(x) < 5.6) { this.saca('cono', x, YB, .85); if (!n.listo && q > -.2) this.boton(n.b == 'AB' ? 'AB' : 'B', x, YB + 1.55, .42, n.t); } } }
    if (sim.enSuper) this.letra('super', 0, .1, 1, .8); this.efectos(t, dt); this.camara(t, dt, 0, -.05, 1);
  }
}
