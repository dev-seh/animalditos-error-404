import { VistaPelea, en } from '../../motor/vista.js'; import { P, card, clamp, lerp, back, twos } from '../../motor/lib.js'; import { BIEN, MAL } from './reglas.js';
const S = Math.sin, C = Math.cos, PINTURA = ['#ff5a8a', '#ffd23b', '#4fd0c0', '#8a6bff', '#7fce5e', '#ff8a3c'];
/** donde pinta cada remate: recorre el muro salteado y despues vuelve a pasar por arriba */
const lugar = (n) => [-5.9 + (n * 5 % 11) * .92 + S(n * 7) * .25, -.55 + (n * 7 % 3) * .55 + S(n * 3) * .12];
export default class extends VistaPelea {
  armar() {
    this.malos = { rata: 7, perro: 6, chancho: 6 }; this.capas([['aduana', 0]]); const L = { lit: false, cast: false };
    this.muro = en(card('muro04', [-5.6, -1.45, 5.6, 1.45], (g) => { P.rect(g, -5.4, -1.35, 10.8, 2.6, '#a9a7b5', .03); P.rect(g, -5.55, 1.15, 11.1, .22, '#7f7d90', .03); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) P.line(g, [[-5.3 + x * 1.2 + (y % 2) * .6, -1.3 + y * .5], [-5.3 + x * 1.2 + (y % 2) * .6, -.85 + y * .5]], '#9795a6', .03); for (let y = 1; y < 5; y++) P.line(g, [[-5.35, -1.32 + y * .5], [5.35, -1.32 + y * .5]], '#9795a6', .03); }, { ppu: 80 }), 2); this.muro.position.set(-1.4, -.3, 0); this.R.add(this.muro);
    this.pool('mancha', () => card('mancha', [-1, -.9, 1, .75], (g) => { g.fillStyle = '#fff'; for (const [x, y, r] of [[0, 0, .42], [.35, .15, .27], [-.36, .1, .3], [.1, -.28, .25], [-.15, .33, .24], [.75, .3, .09], [-.78, -.12, .1], [.6, -.34, .08], [-.5, .5, .07]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } P.line(g, [[.12, -.3], [.12, -.78]], '#fff', .1); P.line(g, [[-.24, -.1], [-.24, -.55]], '#fff', .08); }, { ...L, ppu: 90 }), 33, 3);
    this.ram = this.pu('ramirez', 12); this.chan = this.pu('chancho', 11); super.armar();
    for (const k of new Set([...BIEN.map((b) => b[0]), ...MAL])) this.objs(k, 2, 125, .95); this.pool('zonaV', () => card('zonaV', [-1.6, -.5, 1.6, .5], (g) => { P.el(g, 0, 0, 1.4, .36, '#5fd04a'); }, { ...L, ppu: 90, opacity: .6 }), 3, 8);
    this.pool('escudo', () => card('escudo04', [-.7, -1.15, .7, 1.15], (g) => { P.rect(g, -.6, -1.05, 1.2, 2.1, '#1a1f3a', .06); P.rect(g, -.5, -.95, 1, 1.9, '#7fa6d6', .05); P.rect(g, -.36, .25, .72, .45, '#cfe4ff', .04); P.rect(g, -.5, -.3, 1, .4, '#26325e', .03); P.text(g, 'CANA', 0, -.1, .3, '#f3e9d2'); }, { ppu: 120 }), 6, 60); this.pool('grieta', () => card('grieta04', [-.7, -1.15, .7, 1.15], (g) => { P.line(g, [[-.4, .8], [-.05, .3], [-.25, -.05], [.2, -.6]], '#1a1f3a', .06); P.line(g, [[-.05, .3], [.4, .5]], '#1a1f3a', .05); P.line(g, [[-.25, -.05], [-.48, -.35]], '#1a1f3a', .05); }, { ...L, ppu: 120 }), 6, 60);
  }
  armarMas() { this.texto('rompe', '¡SIN ESCUDO!', .65, ['#cfe4ff']); this.texto('estaBien', '¡ESTÁ BIEN!', .65, ['#8dff5a']); }
  alReiniciar() { this.tiro = -9; }
  antes(t) {
    const { sim } = this, l = this.lat, d = t - (this.tiro ?? -9), n = sim.mural.length, q = clamp(1 - d / .45); this.muro.visible = true;
    for (const m of sim.mural.slice(-33)) { const [x, y] = lugar(m.n), o = this.saca('mancha', x, y, .95 * Math.min(1.15, back((t - m.t) / .18)), (m.n % 5 - 2) * .22); if (o) o.m.material.color.set(PINTURA[m.n % 6]); }
    this.ram.visible = this.chan.visible = true; this.actuar(this.chan, { x: 8.5, y: -2.35 + l * .02, s: .56, flip: true, lid: 1, mouth: S(t * 2) > 0 ? 'O' : undefined, head: .16 + S(t * 2) * .05 }); this.actuar(this.ram, { x: 6.7, y: -2.35 + l * .05, s: .58, flip: true, aR: d < .45 ? lerp(2.7, 1.2, 1 - q) : .5 + S(twos(t) * 2) * .1, aL: -.4, brow: .25, mouth: d < .45 ? 'A' : undefined, look: [clamp((sim.j.x - 6.7) / 8, -1, 1), -.3] });
    if (sim.fase == 2 || sim.fase == 4) this.stage.siren(.3, t, 7, 1); else this.stage.light({ amb: '#dcd6ff', ambI: 1.75 });
  }
  encima(t) {
    const { sim } = this, p = sim.g.p;
    for (const o of sim.tira) {
      const f = clamp((t - o.nace) / (o.t - o.nace)), v = o.ya ? (t - o.ya) / .4 : 0; if (!o.bien && o.ya) continue; if (!o.ya) this.saca(o.bien ? 'zonaV' : 'zona', o.x, o.y, (o.bien ? .7 : .55 + f * .35) + this.lat * .06);
      if (!o.bien && f < 1) this.saca('bpega', o.x, o.y + 3.5, .3 + f * .25);
      const queda = o.hasta - t, parpa = o.bien && !o.ya && queda < p * 1.5 && S(t * 22) < -.2, x = f < 1 ? lerp(6, o.x, f) : o.x, y = f < 1 ? lerp(-.6, o.y + .55, f) + S(f * Math.PI) * 3.4 : o.y + .6 + Math.abs(S(t * 4)) * .12 + v * 2.6; if (!parpa) this.saca(o.k, x, y, 1 - v, f < 1 ? -f * 9 : S(t * 3) * .1, f < 1 ? 125 : this.orden(o.y) + 1);
    }
    for (const e of sim.mal) if (e.escudo > 0 && !e.muerto) { const m = e.mira, g = t - e.tocado < .15 ? .12 : 0, s = e.tipo == 'chancho' ? .95 : .8, x = e.x + m * (.72 - g), y = e.y + (e.tipo == 'chancho' ? 1.45 : 1.2), r = (e.atk ? .12 : .03) * -m + g * m, n = this.orden(e.y) + 1; this.saca('escudo', x, y, s, r, n); if (e.escudo < 2.4) this.saca('grieta', x, y, s, r, n); }
  }
  mas(e) {
    if (e.tipo == 'revolea') this.tiro = this.sim.t; if (e.tipo == 'escudo') { this.pum(e.x, e.y + 1.4, 2, 0, .35); this.sac(.08); }
    if (e.tipo == 'rompe') { this.pum(e.x, e.y + 1.4, 8, 0, .8); this.sac(.35); this.cartel('rompe', e.x, e.y + 3.4); } if (e.tipo == 'agarra') this.cartel('estaBien', e.x, e.y + 3.2); if (e.tipo == 'revienta') { this.polvoT = { x: e.x, y: e.y + .2, t: this.sim.t }; this.pum(e.x, e.y + .5, 5); this.sac(.3); }
  }
}
