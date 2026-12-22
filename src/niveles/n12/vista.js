import { VistaPelea } from '../../motor/vista.js'; import { clamp, lerp } from '../../motor/lib.js';
export default class extends VistaPelea {
  armar() { this.malos = { polilla: 7, rata: 7, chancho: 6 }; this.capas([['indoor', 0]]); this.objs('planta', 5, 25, .62); this.objs('maceta', 5, 25, 1); this.gallo = this.pu('gallo', 12); super.armar(); this.objs('estrella', 5, 185, .8); }
  antes(t) {
    const { sim } = this, l = this.lat; this.gallo.visible = true; this.actuar(this.gallo, { x: 8 - Math.min(1, sim.cosechas) * .6, y: -2.3 + l * .06, s: .56, flip: true, aR: sim.plantas.some((p) => t - p.tocada < 1) ? 2.6 : .4, mouth: undefined }); this.stage.light({ amb: '#ffe8fa', ambI: 1.8 });
    sim.plantas.forEach((p, i) => { const n = this.orden(p.y) - 2, viva = p.hp > 0, mo = t - p.tocada < .3, q = viva ? .28 + p.n * .62 : .12, m = this.saca('planta', p.x + (mo ? Math.sin(t * 60) * .08 : 0), p.y, q * (1 + l * .03 * (p.n >= 1 ? 2 : 1)), viva ? Math.sin(t * 1.3 + i) * .03 : 1.2, n); if (m) m.m.material.color.set(viva ? (p.hp < 55 ? '#d9c07a' : p.n >= 1 ? '#eaffd0' : '#ffffff') : '#8a6a42'); if (p.n >= 1 && viva) { this.saca('estrella', p.x, p.y + 3.15 + l * .12, 1, t); if ((sim.js ?? [sim.j]).some((j) => Math.abs(p.x - j.x) < 1.35 && Math.abs(p.y - j.y) < 1.2)) this.boton('B', p.x, p.y + 3.15, .62); } });
  }
  poseJ(t) { return t - (this.sim.j.corta ?? -9) < .24 ? { aR: 1.7, mouth: 'E' } : {}; }
  mas(e) { if (e.tipo == 'cosecha') { this.pum(e.x, e.y + 1.6, 9); this.cartel('perfecto', e.x, e.y + 3.4); this.sac(.25); } if (e.tipo == 'mordida') { this.pum(e.x, e.y + 1, 2); this.cartel('mal', e.x, e.y + 2.6); } }
}
