// 01 Temporada de caza: ovejas y lobos en el bosque, con aire y amagues (ver nucleo/suelta.js). La oveja tiene lana que frena los golpes; el lobo salta.
// En el estribillo se amigan: el lobo se cubre atras de la oveja y atacan de a dos. Las miras (o) le pegan a cualquiera. d = ataque de a dos.
import { PeleaSuelta } from '../../nucleo/suelta.js';
export const SEC = [{ c: 0, nombre: 'EL REBAÑO', tipos: ['oveja'], max: 2, cada: 4, ataque: '----|--x-' }, { c: 10, nombre: 'LA JAURÍA', tipos: ['lobo', 'lobo', 'oveja'], max: 3, cada: 4, ataque: '--x-|o---' }, { c: 23, nombre: 'SE AMIGARON LAS OVEJAS Y LOS LOBOS', tipos: ['oveja', 'lobo'], max: 4, cada: 3, socios: 1, ataque: 'd---|--x-|d---|--o-' }, { c: 32, nombre: 'ESTÁN COMPRANDO A TODOS', tipos: ['oveja', 'carnero', 'lobo'], max: 4, cada: 3, socios: 1, ataque: 'd---|o---|x-x-|--d-' }, { c: 42, nombre: 'A LOS TIROS', tipos: ['lobo', 'carnero', 'oveja', 'lobo'], max: 5, cada: 2, socios: 1, ataque: 'x-o-|d---|o-x-|d--o' }];
export const LANA = { oveja: 3, carnero: 5 };
export const crear = (g, o) => new Caza(g, SEC, o);
export class Caza extends PeleaSuelta {
  extraArmar() { this.miras = []; }
  crear(tipo, x, y, d = {}) { const e = super.crear(tipo, x, y, { lana: LANA[tipo] ?? 0, ...d }); if (this.s.socios && LANA[tipo] && !d.solo && this.mal.filter((q) => q.tipo == 'lobo' && !q.muerto).length < 2) super.crear('lobo', x + Math.sign(x) * 1.2, y, { lana: 0 }); return e; }
  /** la lana frena los golpes; el remate de la serie, la bola grande, la nube o la contra la sacan */
  herir(e, d, q, como) {
    if (e.muerto || !(e.lana > 0) || como == 'super' || como == 'tiro' || como == 'especial') return super.herir(e, d, q, como);
    const chico = como == 'A' && !(q && this.pega?.fin); if (chico && !this.abierto(e) || como == 'nube') { e.lana -= como == 'nube' ? 1.5 : d; e.tocado = this.t; this.emitir('lana', { x: e.x, y: e.y, e }); if (e.lana <= 0) this.pelar(e); return; }
    this.pelar(e); super.herir(e, chico || como == 'A' ? d : d * .5, q, como);
  }
  pelar(e) { e.lana = 0; this.puntos += 150; this.emitir('pelada', { x: e.x, y: e.y, e }); }
  /** el lobo descansa atras de la oveja mas cercana, del lado de afuera */
  ronda(e, o, lado, T) { const d = super.ronda(e, o, lado, T); if (!this.s.socios || e.tipo != 'lobo') return d; const l = this.mal.filter((q) => LANA[q.tipo] && !q.muerto && !q.atk).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; return l ? { x: l.x + (l.x >= o.x ? 1.15 : -1.15), y: l.y + .12 } : d; }
  moverMalo(e, T, dt) { super.moverMalo(e, T, dt); if (e.tipo == 'lobo' && !e.muerto) { const r = e.atk ? e.atk.t - this.t : 9; e.alt = r < this.abre ? Math.sin(Math.min(1, Math.max(0, 1 - r / this.abre)) * Math.PI) * .9 : 0; } }
  especial(x, k) {
    if (x == 'o') { this.miras.push({ pj: this.turno, t: this.g.t(k), x: this.j.x + 3, y: this.j.y, nace: this.t }); this.emitir('aviso', { t0: this.g.t(k) }); }
    if (x == 'd') { const l = this.mal.filter((e) => this.presa(e) == this.turno && !e.muerto && !e.atk && Math.abs(e.x) < 8.6).sort((a, b) => this.dist(a) - this.dist(b)), a = l.find((e) => LANA[e.tipo]), b = l.find((e) => e.tipo == 'lobo'); [a ?? b, a && b].filter(Boolean).forEach((e, i) => { e.atk = { t: this.g.t(k + i * 1.5), duo: 1 }; this.emitir('aviso', { t0: e.atk.t, e, uno: i }); }); }
  }
  cada(dt) { const { t, g } = this; for (const m of this.miras) { const j = this.js?.[m.pj] ?? this.j; if (t < m.t - g.p * .7) { const k = 1 - Math.exp(-dt * 7); m.x += (j.x - m.x) * k; m.y += (j.y - m.y) * k; } if (!m.ya && t >= m.t) { m.ya = 1; this.emitir('tiro', { x: m.x, y: m.y }); const en = (o) => Math.abs(o.x - m.x) < 1.15 && Math.abs(o.y - m.y) < .7; for (const e of this.mal) if (!e.muerto && en(e)) { this.herir(e, 6, 'bien', 'tiro'); this.puntos += 300; } this.barrer(en, 16); } } this.miras = this.miras.filter((m) => t < m.t + .3); }
  alCorrer(d) { for (const m of this.miras) m.x -= d; for (const e of this.mal) if (e.atk?.a) e.atk.a.x -= d; }
}
export const ayuda = (s, n) => s.tose ? 'Te quedaste sin aire: esperá que pase la tos' : s.tc(3) > s.t ? `${n.A}: pegar. Con el ritmo del tema, se encadena` : s.tc(6) > s.t ? `La lana frena los golpes: la esquila el remate de la serie, o el humo (${n.B})` : s.tc(9.5) > s.t ? `Cuando se te tiran, ${n.A}: contra. O correte` : s.fase == 1 && s.t < s.tc(13) ? 'El lobo se agazapa y salta: pegale en el aire' : s.fase == 1 && s.t < s.tc(16) ? 'Corré la mira arriba de los lobos' : s.fase == 2 && s.t < s.tc(26) ? 'El lobo se esconde atrás de la oveja' : '';
