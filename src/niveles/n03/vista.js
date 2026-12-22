import { VistaPelea, en } from '../../motor/vista.js'; import { clamp, lerp, back } from '../../motor/lib.js';
export default class extends VistaPelea {
  armar() { this.malos = { auto: 7, tanque: 6, heli: 6 }; this.capas([['tropical', 0], ['ciudadita', 1]]); for (const k of ['edif0', 'edif1', 'edif2']) this.objs(k, 4, 14, .62); this.objs('palma', 5, 13, .55); super.armar(); this.te = .6; }
  escala(e) { return { auto: .34, tanque: .42, heli: .5 }[e.tipo]; } altoAviso(e) { return e.tipo == 'heli' ? 3.1 : 1.6; }
  antes(t, dt) { const { sim } = this; this.te = lerp(this.te, .62 * sim.tam, 1 - Math.exp(-dt * 2.5)); this.es = this.te; for (let i = 0; i < 5; i++) { const x = ((i * 5.2 - sim.av) % 26 + 26) % 26 - 13; this.saca('palma', x, -2.55, 1); } for (const e of sim.edif) { const q = e.cae ? clamp((t - e.cae) / .5) : 0; if (q >= 1 || Math.abs(e.x) > 9.5) continue; const m = this.saca('edif' + e.n % 3, e.x + (t - (e.tocado ?? -9) < .2 ? Math.sin(t * 70) * .08 : 0), -2.6 - q * 1.6, 1, q * .5); if (m) m.scale.set(1 + this.lat * .02, 1 - this.lat * .03 - q * .3, 1); } this.stage.light({ amb: '#fff0e0', ambI: 1.8 }); }
  poseJ(t) { if (this.sim.quien) return {}; const d = t - this.sim.j.golpe; return d < .3 ? { lR: d < .1 ? 1.2 : 0, aR: 2.2, aL: -2.2, mouth: 'A', sy: 1 - Math.max(0, .12 - Math.abs(d - .12)) } : {}; }
  mas(e) { if (e.tipo == 'pison') { this.sac(e.q ? .4 : .15); this.polvoT = { x: e.x + .3, y: e.y, t: this.sim.t }; } if (e.tipo == 'derrumbe') { this.pum(e.x, -1.6, 8); this.sac(.4); this.cartel('fuego', e.x, 1); } if (e.tipo == 'crece') this.sac(.6); }
}
