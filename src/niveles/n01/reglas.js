// 01 Temporada de caza: beat em up en el bosque. Las miras (o) disparan al compas y tambien les pegan a las ratas.
import { Pelea } from '../../nucleo/pelea.js';
export const SEC = [{ c: 0, nombre: 'EL CLARO', tipos: ['rata'], max: 2, cada: 4, ataque: '----|--x-' }, { c: 10, nombre: 'LA TROPA', tipos: ['rata', 'cazador'], max: 3, cada: 4, ataque: '--x-|o---' }, { c: 23, nombre: 'SE AMIGARON LAS OVEJAS Y LOS LOBOS', tipos: ['rata', 'perro', 'cazador'], max: 4, cada: 3, ataque: 'x-o-|--x-|x---|--o-' }, { c: 32, nombre: 'EL GUARDABOSQUE', tipos: ['rata', 'chancho', 'cazador'], max: 4, cada: 3, ataque: 'x-x-|o---|x-o-|--x-' }, { c: 42, nombre: 'A LOS TIROS', tipos: ['perro', 'chancho', 'rata', 'cazador'], max: 5, cada: 2, ataque: 'x-o-|x-x-|o-x-|x-xo' }];
export const crear = (g, o) => new Caza(g, SEC, o);
export class Caza extends Pelea {
  extraArmar() { this.miras = []; }
  especial(x, k) { if (x == 'o') { this.miras.push({ pj: this.turno, t: this.g.t(k), x: this.j.x + 3, y: this.j.y, nace: this.t }); this.emitir('aviso', { t0: this.g.t(k) }); } }
  cada(dt) { const { t, g } = this; for (const m of this.miras) { const j = this.js?.[m.pj] ?? this.j; if (t < m.t - g.p * .7) { const k = 1 - Math.exp(-dt * 7); m.x += (j.x - m.x) * k; m.y += (j.y - m.y) * k; } if (!m.ya && t >= m.t) { m.ya = 1; this.emitir('tiro', { x: m.x, y: m.y }); const en = (o) => Math.abs(o.x - m.x) < 1.15 && Math.abs(o.y - m.y) < .7; for (const e of this.mal) if (!e.muerto && en(e)) { this.herir(e, 6, 'bien', 'tiro'); this.puntos += 300; } this.barrer(en, 16); } } this.miras = this.miras.filter((m) => t < m.t + .3); }
  alCorrer(d) { for (const m of this.miras) m.x -= d; }
}
export const ayuda = (s, n) => s.tc(2) > s.t ? 'Moverse y buscar pelea' : s.tc(5) > s.t ? `Cuando el aro del piso se pone verde, ${n.A}: bolita de humo` : s.tc(8) > s.t ? `Cuando se cierra el aro, ${n.A}: contragolpe` : s.tc(10) > s.t ? `${n.B}: bola grande, de lejos` : s.fase == 1 && s.t < s.tc(14) ? 'Corré la mira arriba de las ratas' : '';
