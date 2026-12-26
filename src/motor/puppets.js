// Muñecos de papel. Cada parte se dibuja (o se recorta de una imagen) en el espacio del muñeco:
// pies en (0,0), y hacia arriba, ~5 unidades de alto. En reposo todas las rotaciones son 0.
import { obj } from './sets.js';
import { THREE, P, plane, tex, drawBox, memo, clamp, nextOrder, twos, jit, logo } from './lib.js';

// ---------- bocas: X cerrada, M apretada, A E I O U, F, L
const VIS = ['Z', 'X', 'M', 'A', 'E', 'I', 'O', 'U', 'F', 'L'];
const DK = '#4a1420', TG = '#d9566b', TH = '#fbf6e9';
function drawMouth(g, v, teeth) {
  const hole = (rx, ry, { up = 0, lo = 0, tongue = 0 } = {}) => { g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fillStyle = DK; g.fill(); g.clip(); if (tongue) P.el(g, 0, -ry * 1.05, rx * .75, ry * tongue, TG); if (up) P.rect(g, -rx, ry - up, rx * 2, up, TH); if (lo) P.rect(g, -rx, -ry, rx * 2, lo, TH); g.restore(); };
  if (v == 'Z') { P.poly(g, [[-.2, .03], [-.05, .09], [.14, .06], [.22, -.05], [.12, -.12], [-.1, -.1], [-.21, -.05]], DK, .03); P.poly(g, [[.02, -.02], [.17, -.03], [.2, -.24], [.12, -.31], [.03, -.25]], TG, .04); P.line(g, [[.11, -.06], [.12, -.22]], '#b4465a', .02); } // inconsciente: boca floja, lengua afuera
  if (v == 'X') P.curve(g, [-.24, .02], [-.1, -.05], [.1, -.05], [.24, .02], DK, .05);
  if (v == 'M') P.line(g, [[-.18, 0], [.18, 0]], DK, .065);
  if (v == 'A') hole(.29, .27, { up: .1, tongue: .75 });
  if (v == 'E') hole(.31, .17, { up: .08, tongue: .6 });
  if (v == 'I') hole(.31, .105, { up: .075, lo: .06 });
  if (v == 'O') hole(.19, .22, { tongue: .5 });
  if (v == 'U') hole(.115, .13);
  if (v == 'F') hole(.24, .085, { up: .1 });
  if (v == 'L') hole(.25, .13, { up: .06, tongue: 1.25 });
  if (teeth) { const y = { A: .17, E: .1, I: .06, O: .13, U: .08, F: .05, L: .07 }[v] ?? .0; P.rect(g, -.13, y - .2, .125, .2, TH, .02); P.rect(g, .01, y - .2, .125, .2, TH, .02); }
}
const mouthTex = (v, teeth) => memo('mouth' + v + teeth, () => tex(drawBox([-.4, -.4, .4, .4], (g) => drawMouth(g, v, teeth), { ppu: 420, grainK: .5 })));
const OPEN = { Z: 0, X: 0, M: 0, A: 1, E: .62, I: .35, O: .8, U: .4, F: .25, L: .5 };

const eyeTex = () => memo('eye', () => tex(drawBox([-1.05, -1.05, 1.05, 1.05], (g) => P.el(g, 0, 0, 1, 1, '#fdfaf0'), { ppu: 150 })));
const redEye = () => memo('eyeR', () => tex(drawBox([-1.05, -1.05, 1.05, 1.05], (g) => { P.el(g, 0, 0, 1, 1, '#f7ecd2'); for (let i = 0; i < 11; i++) { const a = i * .571 + .2, k = .5 + (i * .37 % 1) * .2, w = .12 * (i % 2 ? 1 : -1); P.line(g, [[Math.cos(a) * .97, Math.sin(a) * .97], [Math.cos(a + w) * .78, Math.sin(a + w) * .78], [Math.cos(a) * k, Math.sin(a) * k]], '#d2473f', .045); } }, { ppu: 150 })));
const stonedEye = () => memo('eyeF', () => tex(drawBox([-1.05, -1.05, 1.05, 1.05], (g) => { P.el(g, 0, 0, 1, 1, '#d9665d'); P.el(g, 0, .08, .9, .9, '#efa298'); P.el(g, 0, .14, .68, .68, '#f5bfb5'); }, { ppu: 150 })));
const pupTex = () => memo('pup', () => tex(drawBox([-1.05, -1.05, 1.05, 1.05], (g) => P.el(g, 0, 0, 1, 1, '#15110f'), { ppu: 70, grainK: 0 })));
const lidTex = (c) => memo('lid' + c, () => tex(drawBox([-1.1, -1.1, 1.1, 1.1], (g) => { P.el(g, 0, 0, 1.08, 1.08, c); P.line(g, [[-.9, -.12], [.9, -.12]], 'rgba(0,0,0,.45)', .13); }, { ppu: 110 })));
const browTex = (c) => memo('brow' + c, () => tex(drawBox([-.5, -.14, .5, .14], (g) => P.poly(g, [[-.42, -.05], [.42, -.08], [.44, .06], [-.38, .09]], c, .04), { ppu: 220 })));

export class Puppet extends THREE.Group {
  constructor(id) {
    super(); const d = this.def = DEFS[id]; if (!d) throw Error('muñeco ' + id); this.pid = id; this.j = {}; this.inner = new THREE.Group(); this.add(this.inner);
    const parts = Object.entries(d.parts).sort((a, b) => a[1].z - b[1].z);
    for (const [n, p] of parts) { const j = this.j[n] = new THREE.Group(); j.userData.p = p; }
    for (const [n, p] of parts) {
      const j = this.j[n], par = p.parent && this.j[p.parent], pp = par ? par.userData.p.pivot : [0, 0];
      j.position.set(p.pivot[0] - pp[0], p.pivot[1] - pp[1], 0); (par || this.inner).add(j);
      const t = memo(`pt:${id}:${n}`, () => tex(p.img || drawBox(p.box, p.draw, { ppu: d.ppu }))), m = plane(t, p.box[2] - p.box[0], p.box[3] - p.box[1]);
      m.position.set((p.box[0] + p.box[2]) / 2 - p.pivot[0], (p.box[1] + p.box[3]) / 2 - p.pivot[1], p.z * .045); j.add(m); j.userData.mesh = m; j.userData.rest = j.position.clone();
      if (p.texto) { const q = p.texto.box, m2 = this.estampa = plane(memo(`tx:${id}`, () => tex(drawBox(q, p.texto.draw))), q[2] - q[0], q[3] - q[1], { cast: false }); m2.position.set((q[0] + q[2]) / 2 - p.pivot[0], (q[1] + q[3]) / 2 - p.pivot[1], p.z * .045 + .01); j.add(m2); }
    }
    if (d.face) this.face(d.face);
    if (d.mano) { this.mano = this.hold(d.mano.limb, obj(d.mano.o), d.mano.at[0], d.mano.at[1]); }
    if (d.moscas) this.moscas = Array.from({ length: d.moscas }, () => { const m = obj('mosca'); m.renderOrder = nextOrder(); this.inner.add(m); return m; });
    this.setMouth('X');
  }
  face(f) {
    const h = this.j.head, hp = h.userData.p, put = (m, x, y, z) => { m.position.set(x - hp.pivot[0], y - hp.pivot[1], (hp.z + z) * .045); h.add(m); return m; };
    this.eyes = f.eyes.map(([x, y, r]) => { const e = put(plane(f.fumado ? stonedEye() : f.red ? redEye() : eyeTex(), r * 2.1, r * 2.1), x, y, .3), p = put(plane(pupTex(), r * (f.pup ?? .52), r * (f.pup ?? .52), { cast: false }), x, y, .35), l = put(plane(lidTex(f.lid), r * 2.2, r * 2.2, { cast: false }), x, y, .4); return { e, p, l, x: p.position.x, y: p.position.y, r }; });
    this.brows = f.brow ? f.eyes.map(([x, y, r]) => { const b = put(plane(browTex(f.brow), r * 2.1, r * .6), x, y + r * 1.02, .6); b.userData.y = b.position.y; return b; }) : [];
    const [mx, my, mw] = f.mouth;
    if (f.beak) { this.beakIn = put(plane(memo('bin', () => tex(drawBox([0, -.5, .9, .1], (g) => { P.poly(g, [[0, .05], [.72, .02], [.1, -.42]], DK); P.el(g, .25, -.16, .2, .08, TG, -.4); }))), .9, .6), mx + .45, my - .2, .1); const jg = new THREE.Group(); jg.position.set(mx - hp.pivot[0], my - hp.pivot[1], (hp.z + .2) * .045); const lo = plane(memo('blo', () => tex(drawBox([-.05, -.25, .85, .1], (g) => P.poly(g, [[0, .05], [.74, .03], [.12, -.17]], '#d8901c', .03)))), .9, .35); lo.position.set(.4, -.075, 0); jg.add(lo); h.add(jg); this.beak = jg; }
    else { this.mouth = put(plane(mouthTex('X', f.teeth), mw, mw, { cast: false }), mx, my, f.mz ?? .5); }
    if (f.over) { const o = f.over; put(plane(memo('over' + this.pid, () => tex(drawBox(o.box, o.draw))), o.box[2] - o.box[0], o.box[3] - o.box[1]), (o.box[0] + o.box[2]) / 2, (o.box[1] + o.box[3]) / 2, .8); }
    if (f.gafas) { const q = f.gafas; this.gafas = put(plane(memo('gaf' + this.pid, () => tex(drawBox(q.box, q.draw))), q.box[2] - q.box[0], q.box[3] - q.box[1]), (q.box[0] + q.box[2]) / 2, (q.box[1] + q.box[3]) / 2, 1); this.gafas.userData.y = this.gafas.position.y; }
  }
  setMouth(v) { this.v = v; if (this.mouth) { this.mouth.material.map = mouthTex(v, this.def.face.teeth); } if (this.beak) { this.beak.rotation.z = -OPEN[v] * .5; this.beakIn.scale.y = Math.max(.02, OPEN[v]); this.beakIn.visible = OPEN[v] > .05; } }
  abrePico(k) { this.beak.rotation.z = -k * .62; this.beakIn.scale.y = Math.max(.02, k * 1.15); this.beakIn.visible = k > .05; }
  /** pose({x,y,s,r,flip,head,torso,aL,aR,lL,lR,dy, lid, look:[x,y], brow, sentado}) sentado: piernas de frente, colgando (solo Seh y Briz). eR, eL, eP: tamaño de brazos y pierna al pegar; pxL, frenteL: brazo izquierdo corrido y por delante */
  pose(o = {}) {
    const { x = 0, y = 0, z = 0, s = 1, r = 0, flip = false, head = 0, headY = 0, torso = 0, aL = 0, aR = 0, lL = 0, lR = 0, lid = 0, look = [0, 0], brow = 0, browY = 0, sy = 1, gafas = 0, sentado = 0, eR = 1, eL = 1, eP = 1, pxL = 0, frenteL = 0 } = o, J = this.j;
    this.position.set(x, y, z); this.rotation.z = r; this.scale.set(flip ? -s : s, s * sy, s); if (this.estampa) this.estampa.scale.x = flip ? -1 : 1; // el texto nunca queda espejado
    if (J.torso) J.torso.rotation.z = torso; if (J.head) { J.head.rotation.z = head; J.head.position.y = J.head.userData.rest.y + headY; }
    for (const [k, v] of [['armL', aL], ['armR', aR], ['legL', lL], ['legR', lR]]) if (J[k]) J[k].rotation.z = v;
    for (const [k, v] of [['armR', eR], ['armL', eL], ['legR', eP]]) J[k]?.scale.set(v, v, 1); if (J.armL) { const a = J.armL, m = a.userData.mesh; a.position.x = a.userData.rest.x + pxL; m.userData.ro ??= m.renderOrder; m.renderOrder = frenteL || sentado && J.sitL ? J.armR.userData.mesh.renderOrder - .5 : m.userData.ro; }
    if (J.sitL) { J.legL.visible = J.legR.visible = !sentado; J.sitL.visible = J.sitR.visible = !!sentado; }
    this.eyes?.forEach((e) => { e.p.position.x = e.x + look[0] * e.r * .55; e.p.position.y = e.y + look[1] * e.r * .55; e.l.visible = lid > .02; e.l.scale.y = clamp(lid, .05, 1); e.l.position.y = e.y + e.r * (1 - clamp(lid)) * 1.02; });
    if (this.gafas) { this.gafas.position.y = this.gafas.userData.y + gafas; this.gafas.rotation.z = gafas ? .1 : 0; }
    if (this.mano) { const l = this.def.mano.limb; this.mano.rotation.z = -((l == 'armL' ? aL : aR) + torso); } // la taza queda derecha
    this.brows?.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * brow; b.position.y = b.userData.y + browY; }); return this;
  }
  /** actuación base: respira, parpadea, cabecea al hablar */
  act(t, voice, o = {}) {
    const s = twos(t), v = o.silent ? ((o.lid ?? 0) >= 1 ? 'Z' : 'X') : voice(this.def.voz ?? this.pid, t), talk = v == 'X' ? 0 : 1, k = this.pid.charCodeAt(0) + this.pid.length * 3;
    const bl = ((s * 1.0 + k * .37) % 3.1) < .13 ? 1 : 0; this.setMouth(o.mouth ?? v); const ab = this.beak && !o.mouth && !o.silent ? voice.pico(this.def.voz, t) : OPEN[v]; if (this.beak && !o.mouth && !o.silent) this.abrePico(ab); const base = (o.browY ?? 0) > .05 ? 0 : this.def.lid ?? 0, tr = this.def.tiembla ?? 0;
    this.moscas?.forEach((m, i) => { const a = s * (2.6 + i * .7) + i * 2.4; m.position.set(Math.cos(a) * (1.7 + i * .12) + jit(s, i + 20) * .1, 5.15 + i * .1 + Math.sin(a * 1.7) * .4, .6); m.rotation.z = a; m.scale.y = jit(s, i + 30) > 0 ? 1 : .6; });
    return this.pose({ ...o, lid: Math.max(bl, base, o.lid ?? 0), x: (o.x ?? 0) + jit(s, 50) * tr, look: tr ? [(o.look?.[0] ?? 0) + jit(s, 51) * .12, (o.look?.[1] ?? 0) + jit(s, 52) * .1] : o.look, head: (o.head ?? 0) + (talk ? jit(s, k) * .045 : Math.sin(s * 2 + k) * .012), headY: (o.headY ?? 0) + talk * (ab * .05), y: (o.y ?? 0), sy: (o.sy ?? 1) * (1 + Math.sin(s * 3 + k) * .004) });
  }
  hold(limb, obj, x, y, r = 0) { const j = this.j[limb], p = j.userData.p.pivot; obj.position.set(x - p[0], y - p[1], .2); obj.rotation.z = r; obj.traverse((m) => { if (m.isMesh) m.renderOrder = nextOrder(); }); j.add(obj); return obj; }
}

// ---------- dibujos provisorios. assets/cut/<id>/ los reemplaza cuando existe
const shoe = (g, x, c) => { P.el(g, x + .12, .13, .36, .15, c); };
export function body({ w = 1.5, sh = 2.5, hip = .85, coat, pants, skin, shoes = '#1d1a1d', hand = .19, legw = .42, aw = .4, armLen = 1.35, front, long = 0, wing, sleeve, leg, side = .75, back: bk, texto }) {
  const bot = hip - long, sx = w * .40;
  const arm = (s) => ({ parent: 'torso', pivot: [s * sx, sh - .22], box: [s * sx - .8 + s * .45, sh - .5 - armLen, s * sx + .8 + s * .45, sh + .15], z: s < 0 ? 1 : 4, draw(g) { const a = [s * sx, sh - .25], b = [s * (sx + .5), sh - armLen]; const cut = sleeve?.len ?? 1, e = [a[0] + (b[0] - a[0]) * cut, a[1] + (b[1] - a[1]) * cut]; if (sleeve) { P.line(g, [a, b], skin, aw * .62); sleeve.tattoo && s > 0 && P.line(g, [[b[0] - .1, b[1] + .28], [b[0] - .02, b[1] + .12]], '#5d6b78', .1); g.lineCap = 'butt'; P.line(g, [a, e], coat, aw); P.line(g, [[a[0] + (e[0] - a[0]) * .8, a[1] + (e[1] - a[1]) * .8], e], sleeve.cuff, aw); g.lineCap = 'round'; P.el(g, a[0], a[1], aw / 2, aw / 2, coat); } else P.line(g, [a, b], coat, aw); if (wing) { P.el(g, b[0], b[1], .2, .27, wing, s * .4); } else P.el(g, b[0] + s * .05, b[1] - .16, hand, hand, skin); if (!sleeve) P.line(g, [[b[0] - s * .17, b[1] + .1], [b[0] + s * .2, b[1] + .1]], 'rgba(0,0,0,.16)', .035); } });
  return {
    legL: { pivot: [-w * .2, hip], box: [-w * .2 - .6, -.1, -w * .2 + .7, hip + .2], z: 0, draw(g) { if (leg) return leg(g, -w * .2); P.rect(g, -w * .2 - legw / 2, .1, legw, hip, pants); shoe(g, -w * .2, shoes); } },
    legR: { pivot: [w * .2, hip], box: [w * .2 - .6, -.1, w * .2 + .7, hip + .2], z: .5, draw(g) { if (leg) return leg(g, w * .2); P.rect(g, w * .2 - legw / 2, .1, legw, hip, pants); shoe(g, w * .2, shoes); } },
    torso: { texto, pivot: [0, hip], box: [-w * side, bot - .1, w * side, sh + .3], z: 2, draw(g) { bk?.(g); P.poly(g, [[-w * .36, sh], [w * .36, sh], [w * .54, bot + .1], [-w * .54, bot + .1]], coat, .18); front?.(g); } },
    armL: arm(-1), armR: arm(1),
  };
}
/** piernas de alguien sentado de frente: van delante del torso y detras de los brazos */
const sentadas = (x, hip, draw) => Object.fromEntries([-1, 1].map((s) => [s < 0 ? 'sitL' : 'sitR', { pivot: [s * x, hip], box: [s * x - .6, -.65, s * x + .6, hip + .4], z: 2.5, draw: (g) => draw(g, s * x, s) }]));
const head = (y, box, draw) => ({ parent: 'torso', pivot: [0, y], box, z: 5, draw });
export const animal = (o) => ({ voz: o.voz ?? 'nadie', face: { eyes: [[-.22, 3.35, .27], [.33, 3.35, .27]], brow: o.brow ?? '#3a2a22', lid: o.skin, mouth: [.12, 2.72, .8], teeth: false }, parts: { ...body({ w: 1.6, coat: o.coat, pants: o.pants, skin: o.skin, ...o.b }), head: head(2.5, [-1.6, 2.1, 1.6, 5], (g) => { o.behind?.(g); P.el(g, 0, 3.15, .92, .88, o.skin); o.draw?.(g); }) } });
export const muzzle = (g, c, n = '#2a1c1c') => { P.el(g, .1, 2.82, .56, .36, c); P.el(g, .12, 3.05, .16, .1, n); };

/** mancha de polvo blanco */
const talco = (g, x, y, q, seed) => { for (let i = 0; i < 5; i++) { const a = i * 1.9 + seed; P.el(g, x + Math.cos(a) * q * .4, y + Math.sin(a) * q * .3, q * (.42 + (i * seed % 3) * .08), q * .34, 'rgba(250,250,246,.62)'); } for (let i = 0; i < 16; i++) { const a = i * 2.4 + seed, k = q * (.7 + (i * .37 % 1) * .75); P.el(g, x + Math.cos(a) * k, y + Math.sin(a) * k * .85, .016, .016, '#fafaf4'); } };
const logoA = logo;

// Briz: cabeza corrida hacia arriba y un poco estirada (los dibujos siguen en sus medidas viejas)
const CB = (y) => 3.02 + (y - 2.35) * 1.07, largo = (g) => { g.translate(0, CB(0)); g.scale(1, 1.07); };

export const DEFS = {
  cobani: { // detective alcohólico, obeso y sucio
    voz: 'cobani', lid: .3, moscas: 2,
    face: { red: true, pup: .42, eyes: [[-.22, 3.95, .32], [.44, 3.93, .3]], brow: '#3d2415', lid: '#c97f84', mouth: [.22, 2.8, .88], over: { box: [-.95, 2.7, 1.35, 3.42], draw(g) { for (const k of [-1, 1]) P.poly(g, [[.2, 3.32], [.2 + k * .5, 3.31], [.2 + k * .98, 3.0], [.2 + k * 1.04, 2.84], [.2 + k * .8, 2.9], [.2 + k * .66, 2.82], [.2 + k * .48, 2.92], [.2 + k * .3, 2.87], [.2, 3.02]], '#4a2a18', .05); for (let i = -9; i < 10; i++) P.line(g, [[.2 + i * .045, 3.27], [.2 + i * .1 + (i * 7 % 3) * .02, 2.95 + (i * 5 % 4) * .03]], i % 3 ? 'rgba(255,220,180,.16)' : 'rgba(20,8,4,.4)', .022); for (const [x, y] of [[-.25, 3.08], [.62, 3.12], [.84, 2.98], [.02, 3.2]]) P.el(g, x, y, .035, .028, '#e8c06a'); } } },
    parts: { ...body({ w: 2.9, sh: 2.7, hip: .72, long: .2, side: .82, coat: '#a98a58', pants: '#3f342f', skin: '#dd9293', aw: .62, legw: .56, hand: .27, armLen: 1.5, shoes: '#2b211d',
      back(g) { P.el(g, 0, 1.5, 1.95, 1.08, '#a98a58'); },
      front(g) { P.el(g, 0, 1.5, 1.95, 1.08, '#a98a58');
        P.el(g, .08, 1.28, 1.08, .83, '#dd9293'); // panza al aire
        P.poly(g, [[-.42, 2.75], [.55, 2.75], [1.0, 1.75], [1.13, 1.18], [.62, .98], [.05, .93], [-.55, 1.0], [-.98, 1.2], [-.86, 1.75]], '#ded3b4', .08);
        for (const [x, y, q, c] of [[-.45, 1.75, .24, '#b9924e'], [-.3, 1.6, .13, '#a67d3c'], [.62, 1.35, .28, '#8d3f43'], [.72, 1.62, .1, '#8d3f43'], [.1, 1.12, .17, '#b9924e'], [-.6, 1.25, .1, '#75653f']]) P.el(g, x, y, q, q * .8, c + '99');
        P.el(g, .1, .72, .09, .06, '#8c4a52'); for (let i = 0; i < 13; i++) { const x = .1 + ((i * .618 % 1) - .5) * .7, y = .62 + (i * .377 % 1) * .22; P.line(g, [[x, y], [x + ((i * .73 % 1) - .5) * .12, y - .08]], '#5b3226', .018); }
        P.poly(g, [[-.06, 2.5], [.24, 2.52], [.5, 1.75], [.36, 1.42], [.12, 1.66]], '#7a2430', .03); P.el(g, .1, 2.48, .17, .14, '#8d2c3a'); P.el(g, .34, 1.75, .07, .05, '#d8b86a');
        P.poly(g, [[-.45, 2.85], [-1.1, 2.4], [-1.7, 1.6], [-1.55, .68], [-1.02, .62], [-1.05, 1.5], [-.72, 2.1]], '#94773f', .06); P.poly(g, [[.62, 2.85], [1.2, 2.4], [1.72, 1.6], [1.6, .68], [1.12, .62], [1.18, 1.5], [.86, 2.1]], '#94773f', .06);
        for (const [x, y, q] of [[-1.35, 1.0, .2], [-1.15, 1.95, .13], [1.42, .92, .17]]) P.el(g, x, y, q, q * .75, 'rgba(60,38,18,.38)');
        P.rect(g, -1.62, 1.35, .42, .36, '#7d6a4a', .03); for (const k of [0, 1, 2]) { P.line(g, [[-1.6 + k * .17, 1.78], [-1.56 + k * .17, 1.64]], '#e0cfa0', .025); P.line(g, [[-1.6 + k * .17, 1.42], [-1.56 + k * .17, 1.28]], '#e0cfa0', .025); }
        P.star(g, 1.3, 2.05, .23, '#c99f35'); P.line(g, [[1.24, 2.12], [1.38, 1.98]], '#8a6a20', .025);
        P.rect(g, 1.22, 1.22, .34, .4, '#aeb4bd', .06); P.rect(g, 1.32, 1.6, .14, .13, '#7f8690', .02); P.poly(g, [[1.12, 1.32], [1.68, 1.32], [1.62, .85], [1.18, .85]], '#8c713f', .04); } }),
      head: head(2.7, [-1.85, 2.05, 1.85, 5.75], (g) => { for (const k of [-1, 1]) { P.poly(g, [[k * .85, 4.25], [k * 1.42, 4.6], [k * 1.3, 3.85]], '#cf7f85', .1); } P.poly(g, [[-1.32, 3.72], [-1.25, 3.68], [-1.42, 3.9]], '#8c4a52');
        P.el(g, 0, 3.5, 1.36, 1.15, '#dd9293'); P.el(g, -.55, 2.75, .8, .46, '#dd9293'); P.el(g, .7, 2.72, .75, .46, '#d58a8c'); P.curve(g, [-1.0, 2.6], [-.5, 2.28], [.6, 2.24], [1.15, 2.58], '#b96a70', .05);
        for (const [x, y] of [[-.82, 3.3], [1.0, 3.28]]) { P.el(g, x, y, .32, .24, '#cc5a5e'); for (let i = 0; i < 4; i++) P.line(g, [[x - .2 + i * .1, y + .1], [x - .14 + i * .1, y], [x - .2 + i * .12, y - .1]], '#a93a44', .02); }
        for (const [x, y] of [[-.22, 3.68], [.44, 3.66]]) { P.el(g, x, y, .35, .2, '#8f5468'); P.el(g, x, y + .05, .33, .17, '#b0707c'); }
        for (let i = 0; i < 90; i++) { const a = -2.95 + (i * .618 % 1) * 2.75, q = .78 + (i * .377 % 1) * .2; P.el(g, Math.cos(a) * q * 1.3, 3.42 + Math.sin(a) * q * 1.12, .017, .017, '#5d3533'); }
        P.el(g, .2, 3.45, .56, .36, '#c9434d'); P.el(g, .1, 3.58, .2, .09, '#e27a7c'); P.el(g, .03, 3.44, .1, .14, '#6d2432'); P.el(g, .38, 3.44, .1, .14, '#6d2432'); P.line(g, [[.55, 3.62], [.62, 3.52], [.58, 3.42], [.66, 3.34]], '#8f2230', .022); P.line(g, [[-.2, 3.6], [-.26, 3.5], [-.2, 3.4]], '#8f2230', .022);
        g.save(); g.translate(0, 4.45); g.rotate(.09); P.poly(g, [[-.88, 0], [.95, 0], [.86, .62], [.55, .78], [.2, .55], [-.15, .8], [-.7, .72]], '#5e4430', .1); P.rect(g, -.92, -.03, 1.9, .24, '#2a1d17'); P.poly(g, [[-1.65, .02], [-1.1, -.13], [0, -.15], [1.2, -.12], [1.62, .1], [1.0, .1], [-.9, .12]], '#6b4d35', .07); P.el(g, .45, .42, .2, .13, 'rgba(25,14,8,.4)'); P.el(g, -.5, .4, .1, .07, 'rgba(25,14,8,.4)'); P.poly(g, [[1.15, .02], [1.32, .05], [1.24, -.13]], '#2a1d17'); g.restore(); }) },
  },
  ramirez: { // adicto, demacrado, con restos de "talco"
    voz: 'ramirez', tiembla: .022,
    face: { red: true, pup: .3, eyes: [[-.2, 3.5, .33], [.4, 3.52, .28]], brow: '#3b3b42', lid: '#6d6a74', mouth: [.35, 2.68, .74], teeth: true },
    parts: { ...body({ w: 1.25, sh: 2.38, hip: .95, coat: '#2f4a7d', pants: '#243a63', skin: '#c9a0a0', aw: .3, legw: .28, hand: .16, front(g) { P.poly(g, [[-.24, 2.45], [.36, 2.45], [.08, 2.05]], '#d9d6c8'); P.poly(g, [[-.02, 2.32], [.14, 2.32], [.24, 1.45], [.12, 1.32], [.02, 1.45]], '#18243f'); P.line(g, [[-.66, 1.02], [.66, 1.02]], '#15161c', .18); P.rect(g, -.1, .92, .28, .2, '#d6d8dc', .02); P.rect(g, .28, 1.75, .28, .22, '#e6c14c', .03); talco(g, -.3, 1.88, .2, 1); talco(g, .1, 2.12, .15, 2); talco(g, .3, 1.42, .14, 3); talco(g, -.4, 1.32, .1, 4); } }),
      tail: { parent: 'torso', pivot: [-.35, 1.1], box: [-2.1, .1, -.15, 1.6], z: -1, draw(g) { g.strokeStyle = '#c9a0a0'; g.lineWidth = .1; g.beginPath(); g.moveTo(-.35, 1.1); for (const [x, y] of [[-.7, .6], [-.95, .75], [-1.15, .5], [-1.4, .85], [-1.6, .75], [-1.9, 1.35]]) g.lineTo(x, y); g.stroke(); } },
      head: head(2.4, [-1.7, 2.05, 1.7, 5.1], (g) => { for (const k of [-1, 1]) { P.el(g, k * .95 + .02, 3.98, .5, .55, '#6c6b75'); P.el(g, k * .95 + .02, 3.95, .32, .38, '#c08a90'); } P.poly(g, [[-1.42, 4.1], [-1.5, 4.32], [-1.28, 4.24]], '#6c6b75', .03);
        P.poly(g, [[-.82, 3.85], [.85, 3.85], [.88, 3.35], [.62, 2.95], [.55, 2.45], [.1, 2.3], [-.4, 2.45], [-.55, 2.95], [-.86, 3.35]], '#84838e', .16); // cara chupada
        P.poly(g, [[-.62, 3.05], [-.3, 2.85], [-.38, 2.52]], '#62606c', .05); P.el(g, .38, 2.84, .47, .34, '#a5a4ae'); P.el(g, .66, 3.05, .17, .13, '#d2454f'); P.el(g, .6, 3.1, .05, .03, '#f0a0a0'); talco(g, .6, 2.93, .15, 5); talco(g, .3, 2.84, .09, 6); P.curve(g, [.74, 2.95], [.76, 2.9], [.74, 2.84], [.77, 2.78], '#b9d3dc', .035);
        for (const [x, y, q] of [[-.2, 3.27, .37], [.4, 3.3, .32]]) { P.el(g, x, y, q, .29, '#443a55'); P.el(g, x, y + .05, q * .92, .23, '#5d5068'); P.curve(g, [x - q * .75, y - .1], [x - q * .3, y - .24], [x + q * .3, y - .24], [x + q * .75, y - .1], '#332a42', .03); }
        for (const [x, y, a] of [[-.8, 3.1, -2.7], [-.86, 3.25, -2.9], [-.62, 2.7, -2.4], [-.5, 2.5, -2.2], [.62, 2.5, -.8]]) P.line(g, [[x, y], [x + Math.cos(a) * .2, y + Math.sin(a) * .2]], '#62606c', .05);
        for (const y of [-.05, .06]) { P.line(g, [[.75, 2.93 + y], [1.1, 2.98 + y * 2], [1.4, 2.84 + y * 4]], '#d9d9dc', .02); P.line(g, [[.05, 2.9 + y], [-.35, 2.95 + y * 2], [-.62, 2.8 + y * 4]], '#d9d9dc', .02); }
        g.save(); g.translate(0, 3.9); g.rotate(-.07); P.poly(g, [[-.98, 0], [1.0, .02], [1.22, .55], [.2, .8], [-1.15, .52]], '#2f4a7d', .12); P.rect(g, -.98, -.08, 1.98, .2, '#18243f'); P.el(g, .35, -.08, .85, .13, '#10131c'); P.star(g, .1, .34, .2, '#e6c14c'); talco(g, -.62, .42, .12, 7); g.restore(); }) },
  },
  gallo: {
    voz: 'gallo', face: { eyes: [[-.12, 3.72, .27], [.38, 3.72, .25]], brow: '#8f1b22', lid: '#d9d2c4', mouth: [.3, 3.3, .8], beak: true },
    parts: { ...body({ w: 1.5, sh: 2.5, hip: 1.0, coat: '#26222c', pants: '#8b8b93', skin: '#f4efe3', shoes: '#f1f1f1', wing: '#f4efe3', aw: .42, front(g) { P.poly(g, [[-.62, 2.5], [-.4, 2.5], [-.55, 1], [-.78, 1]], '#7b3fa0'); P.poly(g, [[.62, 2.5], [.4, 2.5], [.55, 1], [.78, 1]], '#7b3fa0'); P.line(g, [[.03, 2.4], [.03, 1.0]], '#d8d8df', .035); P.curve(g, [-.3, 2.55], [-.2, 1.95], [.3, 1.95], [.38, 2.55], '#f0c23b', .06); P.el(g, .05, 2.05, .1, .1, '#f0c23b'); } }),
      tail: { parent: 'torso', pivot: [-.4, 1.4], box: [-1.9, .9, -.2, 3.1], z: -1, draw(g) { P.curve(g, [-.4, 1.4], [-1.2, 1.4], [-1.5, 2], [-1.45, 2.8], '#2f6b5e', .3); P.curve(g, [-.4, 1.3], [-1.2, 1.1], [-1.6, 1.5], [-1.7, 2.2], '#1d4a55', .26); } },
      head: head(2.5, [-1.3, 2.1, 1.5, 5.1], (g) => { for (const [x, y, r] of [[-.42, 4.3, .27], [-.05, 4.55, .32], [.36, 4.38, .26]]) P.el(g, x, y, r, r * 1.15, '#cf2a30'); P.poly(g, [[-.5, 2.35], [.5, 2.35], [.6, 3.4], [-.6, 3.4]], '#f4efe3', .2); P.el(g, 0, 3.6, .75, .75, '#f4efe3'); P.el(g, .32, 2.85, .15, .27, '#cf2a30'); P.poly(g, [[.28, 3.55], [1.18, 3.3], [.28, 3.22]], '#f0ab2a', .06); }) },
  },
  seh: { // Animalditos: gorra, lentes, chiva y camiseta blanca con V azul
    voz: 'seh', face: { eyes: [[-.27, 3.38, .26], [.31, 3.38, .26]], brow: '#2a201c', lid: '#c48e70', mouth: [.03, 2.72, .62],
      over: { box: [-.5, 2.2, .56, 3.02], draw(g) { P.poly(g, [[-.36, 2.86], [-.02, 2.96], [.08, 2.96], [.42, 2.86], [.4, 2.93], [.03, 3.0], [-.34, 2.93]], '#2a201c', .04); P.poly(g, [[-.17, 2.44], [.23, 2.44], [.17, 2.3], [.03, 2.22], [-.11, 2.3]], '#2a201c', .05); } },
      gafas: { box: [-1.0, 3.0, 1.04, 3.72], draw(g) { P.line(g, [[-.96, 3.52], [1.0, 3.52]], '#0d0d11', .09); for (const x of [-.31, .35]) { P.poly(g, [[x - .29, 3.6], [x + .29, 3.6], [x + .25, 3.17], [x - .25, 3.17]], '#0d0d11', .1); P.poly(g, [[x - .2, 3.54], [x - .04, 3.54], [x - .14, 3.26], [x - .2, 3.26]], '#4b4f60', .02); } } } },
    parts: { ...body({ w: 1.75, sh: 2.4, hip: 1.0, coat: '#f1eee6', pants: '#26262d', skin: '#d9a484', aw: .54, hand: .2, armLen: 1.35, side: .7, sleeve: { len: .56, cuff: '#2456b8', tattoo: true },
      leg(g, x) { P.rect(g, x - .16, .15, .32, .6, '#d9a484'); P.poly(g, [[x - .36, 1.15], [x + .36, 1.15], [x + .34, .55], [x - .34, .55]], '#26262d', .06); P.line(g, [[x + (x < 0 ? -.33 : .33), 1.1], [x + (x < 0 ? -.31 : .31), .58]], '#6d6d78', .04); P.rect(g, x - .26, .06, .72, .13, '#f4f2ec', .05); P.el(g, x + .1, .2, .33, .14, '#e4e4e8'); P.line(g, [[x, .3], [x + .16, .2]], '#2456b8', .06); },
      front(g) { P.el(g, 0, 1.4, .96, .6, '#f1eee6'); P.poly(g, [[-.7, 2.45], [-.46, 2.45], [0, 2.0], [.46, 2.45], [.7, 2.45], [.78, 2.22], [0, 1.5], [-.78, 2.22]], '#2456b8', .04); P.poly(g, [[-.34, 2.5], [.36, 2.5], [.01, 2.2]], '#d9a484'); P.poly(g, [[-.42, 2.56], [-.12, 2.42], [-.3, 2.28], [-.56, 2.44]], '#1b4597', .03); P.poly(g, [[.44, 2.56], [.14, 2.42], [.32, 2.28], [.58, 2.44]], '#1b4597', .03); logoA(g, -.45, 2.13, .17, '#f1eee6'); P.line(g, [[-.88, .98], [.88, .98]], 'rgba(0,0,0,.12)', .04); P.curve(g, [-.5, 1.24], [-.2, 1.1], [.2, 1.1], [.5, 1.24], 'rgba(0,0,0,.07)', .035); } }),
      ...sentadas(.42, 1.0, (g, x, s) => { const k = x + s * .13; P.rect(g, k - .16, -.2, .32, .9, '#d9a484'); P.rect(g, k - .16, .36, .32, .16, '#b98465'); P.rect(g, k - .17, -.24, .34, .2, '#f4f2ec', .04); P.poly(g, [[x - .3, 1.22], [x + .3, 1.22], [k + .37, .52], [k - .37, .52]], '#26262d', .14); P.el(g, k, .74, .29, .2, '#3a3a44'); P.line(g, [[x + s * .3, 1.1], [k + s * .34, .6]], '#6d6d78', .04); P.el(g, k + s * .05, -.32, .29, .19, '#e4e4e8'); P.rect(g, k + s * .05 - .29, -.52, .58, .12, '#f4f2ec', .05); P.line(g, [[k + s * .05 - .1, -.24], [k + s * .05 + .1, -.24]], '#2456b8', .05); }),
      head: head(2.4, [-1.35, 1.95, 1.4, 4.75], (g) => { for (const k of [-1, 1]) { P.el(g, k * .93, 3.22, .19, .25, '#d9a484'); P.el(g, k * .94, 3.22, .1, .15, '#bf8565'); } P.el(g, 0, 3.12, .88, .92, '#d9a484'); P.el(g, 0, 2.6, .56, .4, '#d9a484'); for (let i = 0; i < 90; i++) { const a = -3.05 + (i * .618 % 1) * 2.96, q = .8 + (i * .377 % 1) * .16; P.el(g, Math.cos(a) * q * .9, 3.08 + Math.sin(a) * q * .93, .016, .016, '#4a3529'); } P.poly(g, [[-.9, 3.65], [-.78, 3.65], [-.82, 3.1], [-.9, 3.2]], '#2a201c', .02); P.poly(g, [[.9, 3.65], [.78, 3.65], [.82, 3.1], [.9, 3.2]], '#2a201c', .02); P.el(g, .03, 3.1, .13, .15, '#c48a69');
        P.poly(g, [[-.9, 3.72], [.92, 3.72], [.86, 4.2], [.5, 4.52], [-.48, 4.52], [-.84, 4.2]], '#2b2b33', .14); P.el(g, 0, 4.6, .09, .05, '#3d3d47'); P.poly(g, [[-.98, 3.7], [1.02, 3.7], [1.12, 3.84], [-1.04, 3.84]], '#1c1c22', .06); P.line(g, [[-.99, 3.66], [1.07, 3.66]], '#c9c9cf', .035); logoA(g, .01, 4.2, .32, '#f1eee6'); }) } },
  briz: { // Animalditos: piluso, buzo negro 420
    voz: 'briz', lid: .42, face: { fumado: true, eyes: [[-.2, CB(3.28), .25], [.32, CB(3.28), .25]], brow: '#1f1815', lid: '#cb9a80', mouth: [.06, CB(2.62), .66] },
    parts: { ...body({ w: 1.52, sh: 3.05, hip: 1.3, long: .12, coat: '#34333d', pants: '#232229', skin: '#e2b498', aw: .46, legw: .42, armLen: 1.62,
      leg(g, x) { P.poly(g, [[x - .23, 1.5], [x + .23, 1.5], [x + .27, .28], [x - .27, .28]], '#25242b', .06); for (const y of [.55, .42]) P.line(g, [[x - .24, y], [x + .1, y - .05]], '#3b3a44', .03); P.rect(g, x - .27, .04, .76, .13, '#2f8f8c', .05); P.el(g, x + .1, .2, .35, .16, '#ece7da'); P.poly(g, [[x + .02, .3], [x + .2, .3], [x + .3, .16], [x + .1, .14]], '#c9b9a0', .02); P.line(g, [[x - .16, .2], [x - .02, .13]], '#c9393e', .05); },
      front(g) { g.save(); g.translate(0, 1.18 - .88 * 1.247); g.scale(1, 1.247); P.poly(g, [[-.55, 2.5], [.6, 2.5], [.42, 2.2], [.03, 2.08], [-.38, 2.2]], '#25242c', .1); P.line(g, [[-.12, 2.3], [-.14, 1.98]], '#dcd8cc', .035); P.line(g, [[.18, 2.3], [.2, 1.94]], '#dcd8cc', .035); P.poly(g, [[-.42, 1.32], [.42, 1.32], [.55, .98], [-.55, .98]], '#2a2932', .04); P.line(g, [[-.84, .94], [.84, .94]], '#25242c', .1); g.restore(); }, texto: { box: [-.7, 1.8, .7, 2.6], draw(g) { P.text(g, '420', 0, 2.2, .62, '#f1ecdd', '"Rockwell Extra Bold", "Rockwell", Impact'); } } }),
      ...sentadas(.36, 1.3, (g, x, s) => { const k = x + s * .13; P.poly(g, [[k - .22, .9], [k + .22, .9], [k + .25, -.2], [k - .25, -.2]], '#1d1c22', .06); for (const y of [.04, -.08]) P.line(g, [[k - .2, y], [k + .12, y - .05]], '#3b3a44', .03); P.poly(g, [[x - .28, 1.42], [x + .28, 1.42], [k + .33, .68], [k - .33, .68]], '#2b2a32', .15); P.el(g, k, .92, .27, .2, '#3f3e49'); P.el(g, k + s * .05, -.32, .3, .2, '#ece7da'); P.rect(g, k + s * .05 - .3, -.54, .6, .12, '#2f8f8c', .05); P.line(g, [[k + s * .05 - .1, -.24], [k + s * .05 + .1, -.24]], '#c9393e', .05); }),
      head: head(CB(2.35), [-1.4, CB(1.95), 1.4, CB(4.6)], (g) => { largo(g); for (const k of [-1, 1]) { P.el(g, k * .8 + .02, 3.02, .17, .24, '#e2b498'); P.el(g, k * .81 + .02, 3.02, .09, .14, '#c58d70'); } P.el(g, 0, 3.1, .76, .78, '#e2b498'); P.poly(g, [[-.66, 3.0], [.68, 3.0], [.48, 2.42], [.18, 2.26], [-.16, 2.26], [-.46, 2.42]], '#e2b498', .12); P.poly(g, [[-.76, 3.5], [-.62, 3.5], [-.66, 3.12], [-.75, 3.18]], '#1f1815', .03); P.poly(g, [[.78, 3.5], [.64, 3.5], [.68, 3.12], [.77, 3.18]], '#1f1815', .03); P.poly(g, [[.05, 3.12], [.12, 3.12], [.2, 2.95], [.0, 2.93]], '#cc967a', .05);
        P.poly(g, [[-.62, 3.72], [.66, 3.72], [.56, 4.28], [.3, 4.4], [-.28, 4.4], [-.52, 4.28]], '#3a3c3b', .12); P.poly(g, [[-.7, 3.78], [.74, 3.78], [1.14, 3.46], [.6, 3.55], [.02, 3.58], [-.56, 3.55], [-1.1, 3.46]], '#2c2e2d', .08); for (const q of [.06, .13]) P.line(g, [[-.78 - q, 3.72 - q], [0, 3.72 - q * .7], [.82 + q, 3.72 - q]], '#454846', .018); }) } },
  oveja: animal({ voz: 'vecino1', skin: '#d8c3ae', coat: '#9cc3dc', pants: '#9cc3dc', b: { long: .5, w: 1.7, front(g) { P.poly(g, [[-.25, 2.55], [.3, 2.55], [.05, 1.7]], '#f3ead8'); P.line(g, [[-.8, 1.3], [.8, 1.3]], '#7da7c4', .14); } }, behind(g) { for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI * 1.3 - .47; P.el(g, Math.cos(a) * .9, 3.35 + Math.sin(a) * .8, .36, .36, '#f1e8d6'); } P.el(g, -1.1, 3.1, .36, .15, '#cdb59d', .3); P.el(g, 1.1, 3.1, .36, .15, '#cdb59d', -.3); }, draw(g) { for (const x of [-.55, 0, .55]) { P.rect(g, x - .24, 4.02 - Math.abs(x) * .25, .48, .3, '#e88fb4', .1); P.line(g, [[x - .15, 4.17 - Math.abs(x) * .25], [x + .15, 4.17 - Math.abs(x) * .25]], '#c56a91', .04); } P.el(g, .1, 3.05, .13, .08, '#8a5d5d'); } }),
  perro: animal({ voz: 'vecino2', skin: '#96683f', coat: '#ece7da', pants: '#4a6fa0', b: { w: 1.7, aw: .36 }, draw(g) { P.poly(g, [[-.75, 3.8], [-1.2, 3.5], [-1.15, 2.7], [-.8, 2.9]], '#6d4828', .1); P.poly(g, [[.75, 3.8], [1.2, 3.5], [1.15, 2.7], [.8, 2.9]], '#6d4828', .1); muzzle(g, '#c79a6d'); } }),
  vaca: animal({ skin: '#efe9e0', coat: '#c95b4d', pants: '#5a4a6a', draw(g) { P.el(g, -.5, 3.5, .4, .45, '#3a322f'); P.poly(g, [[-.6, 3.9], [-.85, 4.4], [-.35, 4.0]], '#d8c79c', .05); P.poly(g, [[.6, 3.9], [.85, 4.4], [.35, 4.0]], '#d8c79c', .05); muzzle(g, '#e7a9a4', '#8a4f55'); } }),
  cabra: animal({ skin: '#b9b0a2', coat: '#5fa8d8', pants: '#24304a', draw(g) { P.curve(g, [-.4, 3.9], [-.6, 4.4], [-.8, 4.5], [-1.1, 4.3], '#6a5a48', .16); P.curve(g, [.4, 3.9], [.6, 4.4], [.8, 4.5], [1.1, 4.3], '#6a5a48', .16); muzzle(g, '#d8d0c2'); P.poly(g, [[-.05, 2.5], [.3, 2.5], [.12, 2.12]], '#e9e3d6', .05); } }),
  gato: animal({ skin: '#d98d3e', coat: '#8f79b8', pants: '#8f79b8', draw(g) { for (const s of [-1, 1]) P.poly(g, [[s * .85, 3.5], [s * .75, 4.35], [s * .25, 3.9]], '#c4772a', .06); muzzle(g, '#f0dcc0', '#c4606a'); } }),
};
