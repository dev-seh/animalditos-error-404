import { VistaPelea, nube } from '../../motor/vista.js'; import { clamp, lerp } from '../../motor/lib.js';
const S = Math.sin, C = Math.cos;
export default class extends VistaPelea {
  armar() { this.malos = { oveja: 5, lobo: 6, carnero: 4 }; this.capas([['bosqueF', 0], ['bosque', 1]]); this.objs('mira', 3, 170); this.pus('borregoP', 5); this.pus('carneroP', 4); this.pool('lana', () => nube('lana', '#f6efdf', '#cfc3a8'), 28, 176); super.armar(); }
  alReiniciar() { this.vellon = []; }
  escala(e) { return { oveja: .57, lobo: .6, carnero: .7 }[e.tipo]; }
  /** sin lana quedan peladas */
  traje(e) { return e.lana > 0 || e.tipo == 'lobo' ? null : e.tipo == 'oveja' ? 'borregoP' : 'carneroP'; }
  poseM(e, t, pre) { if (e.muerto || !e.atk) return; const m = e.mira, sale = this.sim.abierto(e); return e.tipo == 'lobo' ? sale ? { r: -.35 * m, aR: 2.2, aL: 1.7, lL: -.8, lR: -.5, mouth: 'A' } : { sy: 1 - .2 * pre, head: -.12, aR: -.7 * pre, aL: -.9 * pre, mouth: 'E' } : sale ? { r: -.5 * m, head: -.35, aR: -.9, aL: -.9 } : { r: .2 * m * pre, head: .1, aR: -.5, aL: -.5, lR: Math.max(0, S(t * 18)) * .6 * pre }; }
  poseJ(t) { return this.sim.tose ? { head: -Math.abs(S(t * 13)) * .3, mouth: S(t * 26) > 0 ? 'O' : 'E', brow: -.4, lid: .55 } : null; }
  encima(t) {
    const { sim } = this; for (const m of sim.miras) { const q = clamp((m.t - t) / sim.g.p); if (t < m.t) { this.saca('zona', m.x, m.y, .85); this.saca('mira', m.x, m.y + .05, 1 + q * .8, 0); } }
    this.vellon = this.vellon.filter((v) => t - v.t < .8); for (const v of this.vellon) for (let i = 0; i < v.n; i++) { const u = (t - v.t) / .8, a = i * 2.4 + v.t; this.saca('lana', v.x + C(a) * (.4 + u * 2), v.y + S(a) * (.3 + u * 1.1) + u * .7 - u * u * 2, lerp(.26, .08, u), a + u * 3); }
  }
  mas(e) {
    if (e.tipo == 'tiro') { this.pum(e.x, e.y + .3, 6); this.sac(.3); this.polvoT = { x: e.x, y: e.y, t: this.sim.t }; }
    if (e.tipo == 'lana') this.vellon.push({ x: e.x, y: e.y + 1.3, t: this.sim.t, n: 3 }); if (e.tipo == 'pelada') { this.vellon.push({ x: e.x, y: e.y + 1.3, t: this.sim.t, n: 11 }); this.sac(.25); this.cartel('pelada', e.x, e.y + 3.2); } if (this.vellon.length > 4) this.vellon.shift();
  }
  armarMas() { this.texto('pelada', '¡ESQUILADA!', .65, ['#f6efdf']); }
  antes(t) { this.stage.light({ amb: '#ffe0d0', ambI: 1.7 }); }
}
