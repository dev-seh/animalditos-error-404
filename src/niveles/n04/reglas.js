// 04 Q esta bien Q esta mal: el control policial termina a las piñas. Algunos canas llevan escudo: lo rompe el remate de la serie, el humo o la contra.
// Ramirez revolea lo que saca de la mochila. Verde (b) = esta bien: pararse ahi y agarrarlo. Rojo (m) = esta mal: correrse, o que le caiga a la cana. Cada remate pinta el mural.
import { Pelea, AREA } from '../../nucleo/pelea.js'; import { azar, clamp } from '../../nucleo/juego.js';
/** [dibujo, cuanta vida da, cuanto humo da] */
export const BIEN = [['mate', 12, 4], ['faso', 0, 22], ['paty', 14, 0], ['pato', 10, 10], ['pizza', 14, 0], ['hoja', 0, 18]], MAL = ['talco', 'cactus'];
/** escudos: cada cuantos canas viene uno con escudo (0 = ninguno) */
export const SEC = [{ c: 0, nombre: 'CONTROL DE RUTINA', tipos: ['rata'], max: 2, cada: 4, escudos: 0, ataque: '----|--x-|b---|--x-' }, { c: 12, nombre: 'ME DEFIENDO DE ALGÚN BOBO', tipos: ['rata', 'rata', 'perro'], max: 3, cada: 3, escudos: 3, ataque: 'x---|m---|--x-|b-x-' }, { c: 21, nombre: 'Q ESTÁ BIEN, Q ESTÁ MAL', tipos: ['rata', 'perro'], max: 4, cada: 3, escudos: 3, ataque: 'b---|m-x-|x---|m-b-' }, { c: 31, nombre: 'CADA QUIEN EN SU BURBUJA', tipos: ['rata', 'chancho', 'perro'], max: 3, cada: 3, escudos: 3, ataque: 'x---|m---|b-x-|x---' }, { c: 43, nombre: 'CÓDIGOS IMPLÍCITOS', tipos: ['chancho', 'rata', 'perro'], max: 4, cada: 3, escudos: 3, ataque: 'x-x-|m---|b-x-|m-x-' }];
export const ESCUDO = 3, CERCA = [1, .62], CAE = [1.25, .75];
export class Control extends Pelea {
  extraArmar() { this.fija = true; this.tira = []; this.mural = this.mural ?? []; this.nT = 0; }
  crear(tipo, x, y, d = {}) { const e = super.crear(tipo, x, y, d), n = this.s.escudos; if (n && tipo != 'perro' && e.id % n == 0) e.escudo = ESCUDO; return e; }
  /** la calle no se corre: que esperen siempre adentro de la pantalla */
  ronda(e, o, lado, T) { const d = super.ronda(e, o, lado, T); if (Math.abs(d.x) > 6.4) d.x = o.x - lado * Math.abs(d.x - o.x); return d; }
  /** el escudo tapa solo de frente. Los golpes comunes lo van gastando */
  herir(e, d, q, como) {
    const atras = Math.sign(e.x - this.j.x) == e.mira; if (e.muerto || !(e.escudo > 0) || atras || como == 'super' || como == 'especial' || como == 'cae') return super.herir(e, d, q, como);
    const contra = como == 'A' && q && e.atk && Math.abs(e.atk.t - this.t) < this.abre; e.escudo -= como == 'nube' ? 1.2 : d; e.tocado = this.t;
    if (e.escudo > 0 && !contra && !(como == 'bola' && q) && !(q && this.pega?.fin)) { e.vx = Math.sign(e.x - this.j.x || 1) * 1.5; if (q && como == 'A') { e.atk = null; e.atur = Math.max(e.atur, this.t + .3); } /* a tiempo lo frena aunque tape */ this.emitir('escudo', { x: e.x, y: e.y, q }); return; }
    e.escudo = 0; this.puntos += 150; this.emitir('rompe', { x: e.x, y: e.y }); super.herir(e, como == 'nube' ? d : d * .6, q, como);
  }
  /** b: algo bueno, a un par de pasos. m: algo malo, adonde esta el jugador; el lugar queda fijo desde que lo revolea */
  especial(x, k) {
    if (x != 'b' && x != 'm') return; const { j } = this, bien = x == 'b', n = this.nT++, L = bien ? BIEN : MAL, c = bien ? L[n % L.length] : [L[n % L.length]]; let px = j.x; if (bien) { const l = azar(k) < .5 ? 1 : -1; px = j.x + l * 2.6; if (Math.abs(px) > 6) px = j.x - l * 2.6; }
    const o = { bien, k: c[0], vida: c[1], humo: c[2], x: clamp(px, -6.2, 6.2), y: bien ? clamp(-3.75 + (azar(k + 3) - .5) * 1.4, AREA.y0, AREA.y1) : j.y, t: this.g.t(k), nace: this.t, hasta: this.g.t(k + (bien ? 6 : 0)) }; this.tira.push(o); if (!bien) this.emitir('aviso', { t0: o.t }); this.emitir('revolea', { bien });
  }
  cada() {
    const { t } = this; for (const o of this.tira) {
      if (o.ya || t < o.t) continue;
      if (o.bien) { for (const i of this.indices) this.como(i, () => { const { j } = this; if (o.ya || Math.abs(o.x - j.x) > CERCA[0] || Math.abs(o.y - j.y) > CERCA[1]) return; o.ya = t; this.vida = Math.min(100, this.vida + o.vida); this.humo = Math.min(100, this.humo + o.humo); this.puntos += 300; this.emitir('agarra', { x: o.x, y: o.y, k: o.k }); }); continue; }
      o.ya = t; const en = (q) => Math.abs(q.x - o.x) < CAE[0] && Math.abs(q.y - o.y) < CAE[1]; this.emitir('revienta', { x: o.x, y: o.y }); for (const e of this.mal) if (!e.muerto && en(e)) { this.herir(e, 5, 'bien', 'cae'); this.puntos += 200; } this.barrer(en, 13, { x: o.x });
    } this.tira = this.tira.filter((o) => o.ya ? t < o.ya + .4 : t < o.hasta);
  }
  emitir(tipo, d = {}) { super.emitir(tipo, d); if (tipo == 'remate' || tipo == 'especial' || tipo == 'super') { const n = this.mural.length; for (let i = 0; i < (tipo == 'remate' ? 1 : 3); i++) this.mural.push({ t: this.t, n: n + i }); } }
}
export const crear = (g, o) => new Control(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(3) ? `Se pudrió el control. ${n.A}: pegar, en ritmo se encadena` : s.tira.some((o) => o.bien) && s.t < s.tc(12) ? 'Círculo verde: está bien, agarralo' : s.fase == 1 && s.tira.some((o) => !o.bien) ? 'Círculo rojo: está mal, ¡corréte!' : s.fase == 1 && s.mal.some((e) => e.escudo > 0) ? `Escudo: lo rompe el final del combo, o el humo (${n.B})` : '';
