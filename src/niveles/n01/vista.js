import { VistaPelea } from '../../motor/vista.js'; import { clamp } from '../../motor/lib.js';
export default class extends VistaPelea {
  armar() { this.malos = { rata: 5, cazador: 5, perro: 5, chancho: 4 }; this.capas([['bosqueF', 0], ['bosque', 1]]); this.objs('mira', 3, 170); super.armar(); }
  encima(t) { const { sim } = this; for (const m of sim.miras) { const q = clamp((m.t - t) / sim.g.p); if (t < m.t) { this.saca('zona', m.x, m.y, .85); this.saca('mira', m.x, m.y + .05, 1 + q * .8, 0); } } }
  mas(e) { if (e.tipo == 'tiro') { this.pum(e.x, e.y + .3, 6); this.sac(.3); this.polvoT = { x: e.x, y: e.y, t: this.sim.t }; } }
  antes(t) { this.stage.light({ amb: '#ffe0d0', ambI: 1.7 }); }
}
