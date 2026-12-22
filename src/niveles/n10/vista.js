import { Vista, paso, capa } from '../../motor/vista.js'; import { clamp, twos } from '../../motor/lib.js';
const V = 4.4, XB = -2.4, PISO = -3.2;
export default class extends Vista {
  armar() { this.capas([['cielo', 0], ['techo', 1]]); this.seh = this.pu('seh', 40); this.briz = this.pu('briz', 38); this.ra = [this.pu('rata', 36), this.pu('can', 35), this.pu('chancho', 34)]; this.objs('chimenea', 6, 30, 1); this.objs('tanqueagua', 6, 30, .95); this.objs('ropa', 8, 45, 1.1); }
  alEvento(e) { if (e.tipo == 'nota') this.cartel(e.q, XB, .8); if (e.tipo == 'hoja') this.pum(XB, PISO + 1.6, 3); }
  dibujar(t, dt) {
    this.limpiar(); const { sim } = this, p = sim.g.p, k = sim.g.k(t); this.rodar(k * V); const h = sim.salto * 1.9, ba = t - sim.barreT < p * .75 && t >= sim.barreT, par = t < sim.inv && Math.sin(t * 38) > .2 && !this.opc.sinDestellos, he = t < sim.inv - .4, w = paso(t * 1.2), w2 = paso(t * 1.2, 1, 1.5);
    this.dist = (this.dist ?? 0) + ((sim.vida / 100) - (this.dist ?? 0)) * dt * 2; this.ra.forEach((r, i) => { r.visible = true; const z = paso(t * 1.2, 1, i * 2); this.actuar(r, { x: XB - 2.9 - this.dist * 1.6 - i * 1.15, y: PISO + z.dy + (i == 1 ? .1 : 0), s: [.5, .5, .58][i], ...z, dy: 0, aR: 2.2 + Math.sin(t * 9 + i) * .4, mouth: i % 2 ? 'A' : 'E', brow: .4 }); });
    if (!par) { for (const [q, dx, s, z] of sim.quien ? [[this.seh, -1.15, .6, w2], [this.briz, 0, .6, w]] : [[this.briz, -1.15, .58, w2], [this.seh, 0, .62, w]]) { q.visible = true; capa(q, dx ? 38 : 40); this.actuar(q, ba ? { x: XB + dx, y: PISO + .35, s, r: 1.15, lL: .4, lR: .1, aL: -2, aR: 2.4, mouth: 'E' } : { x: XB + dx, y: PISO + h + (h ? 0 : z.dy), s, r: h ? -.12 : -.1, lL: h ? -.8 : z.lL * 1.3, lR: h ? .8 : z.lR * 1.3, aL: h ? -2.3 : z.aL, aR: h ? 2.3 : z.aR, mouth: he ? 'O' : h ? 'A' : undefined }); } }
    const pr = sim.act.filter((a) => a.b && !a.listo)[0]; for (const a of sim.act) { const x = XB + (a.t - t) / p * V; if (Math.abs(x) > 10) continue; if (a.hoja) { if (!a.fuera) this.saca('hoja', x, PISO + (a.alto ? 3.1 : .8), .85, twos(t) * 2); continue; } this.saca(a.b == 'B' ? 'ropa' : a.f < .5 ? 'chimenea' : 'tanqueagua', x, PISO + (a.b == 'B' ? 1.05 : 0), 1); if (!a.listo && t < a.t + .1) this.boton(a.b, x, PISO + (a.b == 'B' ? 3.9 : 2.5), a == pr ? .62 : .46, a.t); }
    this.pools.elipse[0].m.material.opacity = .4 + this.lat * .5; this.saca('elipse', XB, PISO, .75); if (sim.enSuper) this.letra('super', 0, 2.5, 1); this.stage.siren(.5 * (1 - this.dist), t, -7, 0); this.efectos(t, dt); this.camara(t, dt, 0, -.3, 1.04, Math.sin(k * 3.14) * .006);
  }
}
