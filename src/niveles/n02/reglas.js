// 02 N.D.S.: minijuegos cortitos en la consolita, uno atras de otro, cada uno sacado de la letra. El primer compas de cada uno es para leer; despues se juega al pulso.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: "FALTAN 20 PA' LAS 4" }, { c: 18, nombre: 'RIEGO LAS PLANTAS' }, { c: 34, nombre: 'BUSCANDO LA LLAVE' }, { c: 46, nombre: 'NO TE OLVIDES DE SER ÁGIL' }, { c: 60, nombre: 'NÚMEROS DE SUERTE' }];
/** columnas donde caen las bolillas y donde estan las macetas */
export const COL = [-3.9, -1.3, 1.3, 3.9], MAC = [-3.4, 0, 3.4], ATAJA = 1.3, ESQUIVA = .8, RIEGA = 1.7;
/** que se hace en cada juego: titulo grande y ayuda */
export const JUEGOS = {
  ambas: ['¡LAS DOS!', (n) => `Arriba ${n.A}: a la rata. Abajo ${n.B}: saltar`],
  numeros: ['¡EL DE LA SUERTE!', () => 'Movete y atajá solo el número del cartel'],
  reja: ['¡CERRÁ LA REJA!', (n) => `Reja de arriba: ${n.A}. Reja de abajo: ${n.B}`],
  regar: ['¡REGÁ!', (n) => `Andá a la maceta. Gota: ${n.A}. Bicho: ${n.B}`],
  mecha: ['¡PRENDELO!', (n) => `Chispa: ${n.A}. Prender: ${n.A} + ${n.B}. Soplar: ${n.B}`],
  sueno: ['¡NO TE DUERMAS!', (n) => `Al que cierra los ojos: arriba ${n.A}, abajo ${n.B}`],
  llave: ['¡EMBOCÁ LA LLAVE!', (n) => `${n.A} o ${n.B} cuando el candado queda abajo`],
  mar: ['¡TIRALA AL MAR!', (n) => `Lo verde, al mar: ${n.A}. Lo demás te lo quedás: ${n.B}`],
};
/** [compas, juego, compases, patron desde el segundo compas o {n: numero, dif}] ; X = los dos botones, x = cualquiera */
export const PLAN = [
  [2, 'ambas', 4, 'A---B---'], [6, 'numeros', 4, { n: '20' }], [10, 'reja', 4, 'A---B---|A---B---|A-A-B---'], [14, 'numeros', 4, { n: '4', dif: 1 }],
  [18, 'regar', 4, 'A---A---|A---B---|A---B---'], [22, 'mecha', 4, 'A---X---|A-A-X---|A-A-X---'], [26, 'sueno', 4, 'A---B---|A---B---|A-B-A---'], [30, 'reja', 4, 'A---B---|A-A-B---|B-B-A---'],
  [34, 'llave', 4, 'x---x---|x---x---|x-x-x---'], [38, 'mar', 4, 'A---B---|A---B---|A-A-B---'], [42, 'sueno', 4, 'A---B---|A-A-B---|A-B-A---'],
  [46, 'ambas', 4, 'A---B---|A-B-A---|B-A-X---'], [50, 'regar', 4, 'A---B---|A-A-B---|A-B-A---'], [54, 'mecha', 4, 'A-A-X---|A-A-X-B-|A-A-X---'], [58, 'mar', 2, 'A-B-A---'],
  [60, 'numeros', 6, { n: '420', dif: 2 }],
].map(([c, id, n, d]) => ({ c, id, n, d, hasta: c + n }));
const FALSOS = ['7', '13', '48', '22'];
export class Nds extends Compas {
  partitura() {
    return PLAN.flatMap((g) => {
      const c1 = g.c + 1, fin = g.hasta; let col = 0, kA = -9;
      if (g.id == 'numeros') { const r = []; for (let k = c1 * 4, ant = 1; k <= fin * 4 - 2; k += 2) { const op = [0, 1, 2, 3].filter((i) => i != ant && Math.abs(i - ant) <= (g.d.dif == 2 ? 2 : 1)), i = op[Math.floor(azar(k * 1.3) * op.length)], ot = [0, 1, 2, 3].filter((q) => q != i), f = (q, s) => ({ k: q, bola: 1, antes: 4, muereEn: 1, n: FALSOS[Math.floor(azar(q * 2.7 + s) * 4)], x: COL[s] }); r.push({ k, bola: 1, buena: 1, n: g.d.n, x: COL[i], antes: 4 }, f(k, ot[Math.floor(azar(k) * 3)])); if (g.d.dif == 2) { const o2 = ot[Math.floor(azar(k + .5) * 3)]; if (COL[o2] != r.find((q) => q.k == k && !q.buena).x) r.push(f(k, o2)); } ant = i; } return r.map((a) => ({ ...a, g })); }
      return patron([[c1, fin, g.d]]).map(({ k, x }, i) => { const a = { k, b: x == 'X' ? 'AB' : x, antes: 4, i, g }; if (g.id == 'regar') { const c = Math.floor(k / 4); if (c != kA) col = kA < 0 ? 2 : col == 1 ? azar(k * 1.9) < .5 ? 0 : 2 : 1; kA = c; /* una maceta por compas, siempre a la de al lado */ a.x = MAC[col]; } return a; });
    });
  }
  armar() { this.j = { x: 0, v: 0, mira: 1 }; this.jg = null; this.ultA = this.ultB_ = -9; }
  /** solo se camina donde caminar sirve */
  get camina() { return this.jg?.id == 'numeros' || this.jg?.id == 'regar'; }
  mover(dt, mov) {
    const c = this.g.k(this.t) / 4, g = PLAN.findLast((q) => c >= q.c && c < q.hasta) ?? null, j = this.j;
    if (g != this.jg) { if (this.jg) this.vida = Math.min(100, this.vida + 10); if (this.jg && this.fallas == 0) { this.puntos += 500; this.humo = Math.min(100, this.humo + 6); this.emitir('limpio'); } this.jg = g; this.fallas = 0; j.x = j.v = 0; if (g) this.emitir('minijuego', { g }); }
    j.v += ((this.camina ? mov.x * 7 : 0) - j.v) * (1 - Math.exp(-dt * 16)); j.x = clamp(j.x + j.v * dt, -4.9, 4.9); if (Math.abs(j.v) > .4) j.mira = Math.sign(j.v);
  }
  puede(a) { return a.g.id != 'regar' || Math.abs(this.j.x - a.x) < RIEGA; }
  seguir(a) {
    if (!a.bola || a.ya || this.t < a.t) return; a.ya = 1; const d = Math.abs(a.x - this.j.x), toca = d < (a.buena ? ATAJA : ESQUIVA);
    if (a.buena && toca) { a.listo = d < .55 ? 'perfecto' : 'bien'; a.th = this.t; this.acierto(a.listo, 1.5); this.emitir('ataja', { a, q: a.listo }); }
    else if (a.buena || toca) this.fallar(a);
  }
  costo(a) { return a.bola ? a.buena ? 9 : 5 : 8; }
  /** cada juego es nuevo para el que juega: mas margen que en los demas niveles */
  get holgura() { return super.holgura * 1.2; }
  alFallar() { this.fallas++; }
  libre(b) { this[b == 'A' ? 'ultA' : 'ultB_'] = this.t; } alAcertar(a) { if (a.b != 'B') this.ultA = this.t; if (a.b != 'A') this.ultB_ = this.t; }
  alSuper() { for (const a of this.act) if (a.b && !a.listo) this.acertar(a, 'perfecto'); }
}
export const crear = (g, o) => new Nds(g, SEC, o);
export const ayuda = (s, n) => s.jg && s.g.k(s.t) < s.jg.c * 4 + 6 ? JUEGOS[s.jg.id][1](n) : '';
