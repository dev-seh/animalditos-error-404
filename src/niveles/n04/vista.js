import { Vista } from '../../motor/vista.js'; import { THREE, P, card, clamp, lerp, back, out, twos } from '../../motor/lib.js'; import { letras } from '../../motor/sets.js'; import { capa } from '../../motor/vista.js';
import { COSAS } from './reglas.js';
export default class extends Vista {
  armar() {
    this.capas([['aduana', 0]]); this.ram = this.pu('ramirez', 10); this.chan = this.pu('chancho', 9); this.seh = this.pu('seh', 40); this.briz = this.pu('briz', 40); for (const k of new Set(Object.values(COSAS).map((c) => c[0]))) this.objs(k, 4, 60, 1.35);
    const mesa = this.m1 = card('mesaC', [-7.5, -2, 7.5, 1], (g) => { P.poly(g, [[-6.6, .3], [6.6, .3], [7.2, -.5], [-7.2, -.5]], '#8b93a6', .1); P.rect(g, -7.2, -2, 14.4, 1.5, '#4b5163', .04); }, { ppu: 90 }); const G = new THREE.Group(); G.add(mesa); G.position.set(0, -2.9, 0); this.R.add(capa(G, 30));
    const caja = (k, tx, c) => { const m = card('caja' + k, [-2, -1.4, 2, 1.6], (g) => { P.poly(g, [[-1.6, .5], [1.6, .5], [1.3, -1.2], [-1.3, -1.2]], c, .14); P.el(g, 0, .5, 1.6, .28, '#1a1430'); P.text(g, tx, 0, -.35, .62, '#f3e9d2'); }, { ppu: 110 }), g = new THREE.Group(); g.add(m); this.R.add(capa(g, 50)); return g; }; this.cB = caja('e', 'ESCONDER', '#5a3a7a'); this.cA = caja('m', 'MOSTRAR', '#2f7a4a'); this.cB.position.set(-4.7, -3.0, 0); this.cA.position.set(4.7, -3.0, 0);
    this.nom = {}; for (const [k, c] of Object.entries(COSAS)) { const l = letras(c[1], .42, { fill: ['#f3e9d2'] }); capa(l, 70); this.R.add(l); this.oc.push(l); this.nom[k] = l; }
  }
  alEvento(e) { if (e.tipo == 'nota') { this.cartel(e.q, 0, 1.4); this.pum(e.a.b == 'A' ? 4.7 : -4.7, -2.3, 3); } if (e.tipo == 'dano') this.sirena = this.sim.t; }
  dibujar(t, dt) {
    this.limpiar(); const { sim } = this, { g } = sim, p = g.p, l = this.lat, ale = clamp(1 - (t - (this.sirena ?? -9)) / 1.1), u = sim.ultB && t - sim.ultB.t < .25 ? sim.ultB.b : null; if (ale) this.stage.siren(ale, t, 6, 1);
    this.ram.visible = this.chan.visible = this.seh.visible = this.briz.visible = true; this.actuar(this.chan, { x: 6.6, y: -2.1, s: .72, flip: true, aR: ale ? 2.5 : .3, mouth: ale ? 'A' : undefined, brow: .35 }); this.actuar(this.ram, { x: 0, y: -2.35 + l * .05, s: .82, aL: -.8 + Math.sin(twos(t) * 3) * .1, aR: ale ? 2.6 : .9, look: [0, -.8], mouth: ale ? 'O' : sim.fase == 3 ? 'E' : undefined, brow: ale ? -.5 : .2, lid: sim.fase == 3 ? .55 : undefined, head: sim.fase == 3 ? Math.sin(twos(t) * 2) * .12 : 0 });
    this.actuar(this.briz, { x: -7.1, y: -4.6 + l * .05, s: .72, aR: u == 'B' ? 1.7 : .5, mouth: ale ? 'O' : undefined, look: [.8, 0] }); this.actuar(this.seh, { x: 7.2, y: -4.75 + l * .05, s: .74, flip: true, aR: u == 'A' ? 1.7 : .5, mouth: ale ? 'O' : undefined });
    this.cA.scale.setScalar(1 + (u == 'A' ? .08 : 0)); this.cB.scale.setScalar(1 + (u == 'B' ? .08 : 0)); const ya = this.esYa(this.prox) ? .75 : .6; this.boton('B', -4.7, -1.75, ya); this.boton('A', 4.7, -1.75, ya);
    const L = sim.act.filter((a) => a.b); let prim = 1; for (const a of L) { const q = (a.t - t) / p; let x = 0, y = -1.55, s = 1, r = 0; if (a.listo && a.th) { const v = clamp((t - a.th) / .28), d = a.b == 'A' ? 1 : -1; x = d * 4.7 * out(v); y = lerp(-1.55, -2.3, v) + Math.sin(v * 3.14) * 1.8; s = 1 - v * .5; r = -d * v * 5; if (v >= 1) continue; } else if (a.listo) { const v = (t - a.tf) * 2; if (v > 1) continue; y += v * 2; r = v * 6; s = 1 - v; } else if (q > .15) { const v = clamp((3.5 - q) / 2.4); x = lerp(-1.4, 0, v) - Math.max(0, q - 1) * 2.0; y = -1.55 + Math.abs(Math.sin(v * 6.28)) * (1 - v) * 1.2; s = .75 + v * .25; }
      this.saca(COSAS[a.cosa][0], x, y, s, r, 60 + Math.round(10 - q)); if (!a.listo && prim) { prim = 0; const n = this.nom[a.cosa]; n.visible = true; n.position.set(x, y + 1.25, .6); this.aro(x, y, a.t, .95); } }
    if (sim.enSuper) this.letra('super', 0, 2.2, 1); this.efectos(t, dt); this.camara(t, dt, 0, -.12, 1.0);
  }
}
