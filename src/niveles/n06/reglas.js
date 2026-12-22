// 06 Antivirulana: beat em up en la placa. Pegar a destiempo duplica al virus. B: giro con la virulana, limpia alrededor.
import { Pelea, TIPOS } from '../../nucleo/pelea.js';
export const SEC = [{ c: 0, nombre: 'PLACA MADRE', tipos: ['virus'], max: 3, cada: 4, ataque: '----|--x-' }, { c: 13, nombre: 'POP UPS', tipos: ['virus'], max: 5, cada: 2, ataque: '--x-|x---' }, { c: 27, nombre: 'EN PEQUEÑAS DOSIS PUEDE CURAR', tipos: ['virus', 'virus', 'troyano'], max: 5, cada: 2, ataque: 'x-x-|--x-|p---|x-x-' }, { c: 43, nombre: 'PANTALLA AZUL', tipos: ['virus', 'troyano'], max: 6, cada: 2, ataque: 'x-x-|p-x-|x--x|xp--' }, { c: 56, nombre: 'EL MEJOR ANTIVIRUS', tipos: ['virus', 'virus', 'troyano'], max: 7, cada: 1, ataque: 'x-xp|x-x-|p-x-|xx-x' }];
export class Placa extends Pelea {
  extraArmar() { this.pul = []; this.giro = -9; }
  enGolpe(e, q) { if (!q && e.tipo == 'virus' && e.hp > 0 && this.mal.filter((m) => !m.muerto).length < 9) { const h = this.crear('virus', e.x + 1, e.y + (e.y > -3.7 ? -.6 : .6), { copia: 1 }); h.atur = this.t + .5; this.emitir('duplica', { x: e.x, y: e.y }); } }
  estilo(q, n) { return q ? super.estilo(q, n) : `SEH: bolitas de humo rápidas (${n.A}) y giro con la virulana (${n.B})`; }
  soplar(t) { if (this.quien) return super.soplar(t); const { j, g } = this; if (this.t - j.bola < g.p * .9) return; const q = this.juicio(t); j.bola = this.t; this.giro = this.t; if (q) this.acierto(q, .6); this.emitir('giro', { q }); if (q) for (const e of this.mal) if (!e.muerto && Math.abs(e.x - j.x) < 2.3 && Math.abs(e.y - j.y) < 1.4) this.herir(e, q == 'perfecto' ? 1.6 : 1, q, 'giro'); }
  // pulso electrico que recorre una fila
  especial(x, k) { if (x == 'p') { this.pul.push({ t: this.g.t(k), y: this.j.y, d: k % 8 < 4 ? 1 : -1, nace: this.t }); this.emitir('aviso', { t0: this.g.t(k) }); } }
  cada() { for (const p of this.pul) if (!p.ya && this.t >= p.t) { p.ya = 1; this.emitir('chispazo', { y: p.y }); this.barrer((j) => Math.abs(j.y - p.y) < .5, 14); for (const e of this.mal) if (!e.muerto && Math.abs(e.y - p.y) < .4) this.herir(e, 1, 'bien', 'rayo'); } this.pul = this.pul.filter((p) => this.t < p.t + .4); }
}
export const crear = (g, o) => new Placa(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(5) ? `Soplá en el pulso (${n.A}): a destiempo se duplican` : s.t < s.tc(9) ? `${n.B}: giro con la virulana` : s.fase == 2 && s.t < s.tc(32) ? 'Pulso eléctrico: cambiá de fila' : '';
