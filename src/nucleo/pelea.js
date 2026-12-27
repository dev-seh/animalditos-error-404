// Beat em up ritmico. A pega cuerpo a cuerpo y siempre entra; a tiempo encadena la serie de cada uno (ver golpes.js) hasta el remate. B es humo: bola que va lejos (Seh) o nube que queda (Briz). A + B: especial.
// Los malos rodean; el director elige quien pega y avisa dos pulsos antes. Pegarle a tiempo al que ataca = contra.
import { Juego, clamp, azar } from './juego.js'; import { NADA } from './dos.js'; import { VENTANA } from './ritmo.js'; import { GOLPES, ESPECIAL, COSTO, AGUANTA, APURO, RESPIRO, PEGADO, LIVIANO, medioQueSigue, caida } from './golpes.js';
export const TIPOS = { oveja: { hp: 2, v: 1.8, d: 11, s: .57 }, lobo: { hp: 3, v: 3.4, d: 12, s: .6 }, carnero: { hp: 5, v: 1.5, d: 16, s: .7 }, rata: { hp: 3, v: 2.3, d: 12, s: .56 }, cazador: { hp: 3, v: 2, d: 12, s: .56 }, chancho: { hp: 8, v: 1.5, d: 17, s: .68 }, perro: { hp: 3, v: 4.2, d: 12, s: .5 }, virus: { hp: 3, v: 2.6, d: 9, s: .8 }, troyano: { hp: 9, v: 1.5, d: 15, s: 1.3 }, polilla: { hp: 1.5, v: 2.8, d: 8, s: .9 }, fantasma: { hp: 3, v: 2, d: 12, s: .8 }, auto: { hp: 3, v: 2.6, d: 12, s: .5 }, tanque: { hp: 8, v: 1.4, d: 16, s: .7 }, heli: { hp: 3, v: 2.5, d: 11, s: .7, vuela: true } };
export const AREA = { x0: -6.9, x1: 6.9, y0: -4.75, y1: -2.75 };
export class Pelea extends Juego {
  /** seccion: {tipos:[...], max, cada (pulsos entre apariciones), ataque:'x---|--x-', extra:'...'} */
  armar() { this.j = { x: -1, y: -3.7, vx: 0, vy: 0, mira: 1, golpe: -9, bola: -9, combo: 0, comboT: -9, g: null, emb: null, esp: null, remate: -9 }; this.b = { x: -2.4, y: -3.4 }; if (this.coop) { this.js = [this.j, { ...this.j, x: -2.8, y: -3.2 }]; this.b = this.js[1]; } this.mal = []; this.bolas = []; this.nubes = []; this.av = this.av ?? 0; this.id = 1; this.kS = this.kA = Math.floor(this.g.k(this.t)); this.bajas = 0; this.extraArmar?.(); }
  get cuerpos() { return true; }
  /** de a dos, cada malo va por uno: mitad y mitad */
  presa(e) { return this.coop ? e.id % 2 : 0; }
  get alcance() { return this.quien ? 3.6 : 2.9; }
  get golpes() { return GOLPES[this.quien]; }
  get nomEspecial() { return ESPECIAL[this.quien].nombre; }
  /** golpes de la serie que ya entraron; se pierde si se tarda en seguirla */
  serie(j = this.j) { return this.t - j.comboT < this.g.p * AGUANTA ? j.combo : 0; }
  /** en medio de un especial no se cambia de personaje */
  cambiar() { return (this.js ?? [this.j]).some((j) => j.esp) ? false : super.cambiar(); }
  get cambiable() { return true; }
  estilo(q, n) { return q ? `BRIZ: golpes largos que barren a varios (${n.A}) y nube que queda (${n.B})` : `SEH: piñas y patadas rápidas (${n.A}) y bola de humo que va lejos (${n.B})`; }
  /** el que estaba atras pasa adelante, cada uno en el lugar del otro */
  alRelevo() { const { j, b } = this, { x, y } = b; b.x = j.x; b.y = j.y; j.x = clamp(x, AREA.x0, AREA.x1); j.y = clamp(y, AREA.y0, AREA.y1); j.vx = j.vy = 0; j.combo = 0; }
  crear(tipo, x, y, d = {}) { const T = TIPOS[tipo], hp = T.hp * (this.coop ? 1.35 : 1), e = { id: this.id++, tipo, x, y, hp, max: hp, mira: -Math.sign(x) || 1, atur: -9, tocado: -9, nace: this.t, f: azar(this.id * 3.1), ...d }; this.mal.push(e); return e; }
  objetivo(e) { return this.j; }
  moverJ(dt, mov) {
    const { j, t } = this, k = 1 - Math.exp(-dt * 20), quieto = t < j.golpe + .1 || t < (j.atur ?? -9) || j.esp && !(t < j.esp.cae);
    if (j.emb) { const q = 1 - Math.exp(-dt * 34); j.x += (j.emb.x - j.x) * q; j.y += (j.emb.y - j.y) * q; if (t > j.emb.hasta) j.emb = null; }
    j.vx += ((quieto ? 0 : mov.x * 5.4) - j.vx) * k; j.vy += ((quieto ? 0 : mov.y * 3.9) - j.vy) * k; if (Math.abs(j.vx) > .4 && t > j.golpe + .25) j.mira = Math.sign(j.vx); j.x = clamp(j.x + j.vx * dt, AREA.x0, AREA.x1); j.y = clamp(j.y + j.vy * dt, AREA.y0, AREA.y1);
  }
  mover(dt, mov) {
    const { j, g, t } = this, s = this.s, p = g.p, T = (e) => TIPOS[e.tipo]; for (const i of this.indices) this.como(i, () => { this.seguirEspecial(); this.moverJ(dt, i ? mov.dos ?? NADA : mov); });
    if (!this.fija) { const l = this.coop && this.js[1].x > j.x ? this.js[1] : j, e = l.x - 2.6; if (e > 0 && l.vx > 0) { this.correrMundo(e * Math.min(1, dt * 6)); if (this.coop) for (const q of this.js) q.x = Math.max(q.x, AREA.x0); } }
    if (!this.coop) { this.b.x += (j.x - j.mira * 1.5 - this.b.x) * (1 - Math.exp(-dt * 6)); this.b.y += (clamp(j.y + .35, AREA.y0, AREA.y1) - this.b.y) * (1 - Math.exp(-dt * 6)); }
    // aparicion y ataques por pulso
    const kk = Math.floor(g.k(t)); if (kk > this.kS) { this.kS = kk; const vivos = this.mal.filter((e) => !e.muerto); if (s.tipos && vivos.length < s.max + (this.coop ? 1 : 0) && (kk % s.cada == 0 || !vivos.length) && t < this.dur - 5) { const n = kk + this.fase * 7, tipo = s.tipos[Math.floor(azar(n) * s.tipos.length)], lado = azar(n + 5) < .6 ? 1 : -1; this.crear(tipo, lado * 9, AREA.y0 + azar(n + 9) * (AREA.y1 - AREA.y0)); if (vivos.length < Math.min(2, s.max) - 1) this.crear(s.tipos[Math.floor(azar(n + 3) * s.tipos.length)], -lado * 9, AREA.y0 + azar(n + 4) * (AREA.y1 - AREA.y0)); } this.alPulso?.(kk); }
    const ka = Math.floor(g.k(t) + 2); if (ka > this.kA) { this.kA = ka; const pt = (s.ataque ?? '----').split('|'), c = Math.floor(ka / 4), x = pt[((c % pt.length) + pt.length) % pt.length][((ka % 4) + 4) % 4]; if (x == 'x') for (const i of this.indices) { const e = this.mal.filter((e) => this.presa(e) == i && !e.muerto && !e.atk && !e.pasivo && Math.abs(e.x) < 8.6).sort((a, b) => this.dist(a) - this.dist(b))[0]; if (e) { e.atk = { t: g.t(ka) }; this.emitir('aviso', { t0: e.atk.t, e }); } } else if (x && x != '-') this.como(this.coop ? (this.nE = (this.nE ?? 0) + 1) % 2 : 0, () => this.especial?.(x, ka)); }
    for (const e of this.mal) this.como(this.presa(e), () => this.moverMalo(e, T(e), dt));
    this.mal = this.mal.filter((e) => !e.muerto || t < e.muerto + .7);
    for (const b of this.bolas) { b.x += b.v * dt; const e = this.mal.find((e) => !e.muerto && Math.abs(e.x - b.x) < .8 && Math.abs(e.y - b.y) < .8 && !b.ya?.includes(e.id)); if (e) { this.como(b.pj, () => this.herir(e, b.d, b.q, 'bola')); (b.ya ??= []).push(e.id); if (b.q != 'perfecto') b.fuera = 1; } if (Math.abs(b.x) > 9 || t > b.muere) b.fuera = 1; } this.bolas = this.bolas.filter((b) => !b.fuera); this.ahumar(); this.cada?.(dt, mov);
  }
  correrMundo(d) { this.av += d; for (const q of this.js ?? [this.j]) if (q.emb) q.emb.x -= d; this.j.x -= d; this.b.x -= d; for (const e of this.mal) e.x -= d; for (const b of this.bolas) b.x -= d; for (const n of this.nubes) n.x -= d; this.alCorrer?.(d); }
  dist(e) { const o = this.como(this.presa(e), () => this.objetivo(e)); return Math.hypot(e.x - o.x, (e.y - o.y) * 1.6); }
  moverMalo(e, T, dt) {
    const { t, g } = this; if (e.muerto) { e.x += e.vx * dt; e.alt = Math.max(0, (e.alt ?? 0) + (5 - (t - e.muerto) * 16) * dt); return; } if (t < e.atur) { e.x += (e.vx ?? 0) * dt; e.vx *= Math.exp(-dt * 8); return; }
    const o = this.objetivo(e), lado = e.x >= o.x ? 1 : -1; let dx, dy, v = T.v * (Math.abs(e.x) > 6.5 ? 2.2 : 1);
    if (e.atk) { const r = e.atk.t - t; ({ x: dx, y: dy } = this.destino(e, r, o, lado)); v = r < g.p * 1.4 ? 7 : T.v; if (t >= e.atk.t + .1) { const cerca = Math.abs(e.x - o.x) < 1.95 && Math.abs(e.y - o.y) < .75; e.pego = t; e.atk = null; e.atur = t + .45; e.vx = 0; this.emitir('zarpazo', { x: e.x, y: e.y }); if (cerca) this.golpeado(e, T.d, o); else if (this.dist(e) < 4) { this.acierto('bien'); this.emitir('esquive', { q: 'bien' }); } return; } }
    else ({ x: dx, y: dy } = this.ronda(e, o, lado, T));
    const mx = clamp(dx, -8.8, 8.8) - e.x, my = dy - e.y, m = Math.hypot(mx, my); if (m > .05) { const q = Math.min(1, v * (t < (e.lento ?? -9) ? .55 : 1) * dt / m); e.x += mx * q; e.y += my * q; e.anda = m > .3 ? 1 : 0; } else e.anda = 0; e.mira = o.x < e.x ? -1 : 1;
  }
  /** adonde va el que esta por pegar (faltan r segundos) y donde espera el que no */
  destino(e, r, o, lado) { return { x: o.x + lado * 1.35, y: o.y }; }
  ronda(e, o, lado, T) { const a = e.f * 6.28 + this.t * .25, r = T.vuela ? 2.6 : 3 + e.f * 1.4; return { x: o.x + (e.tipo == 'cazador' ? lado * 5 : lado * r), y: -3.7 + Math.sin(a) * .95 }; }
  /** segundos alrededor del golpe en que pegarle es contra, y si ese golpe le corta el ataque */
  get abre() { return .2; }
  corta(e, q, como) { return q || como == 'super'; }
  golpeado(e, d) { this.j.atur = this.t + .2; this.j.vx = Math.sign(this.j.x - e.x) * 6; this.danar(d * 1.5, { x: this.j.x, e }); }
  herir(e, d, q, como) { const { t } = this, hu = como == 'nube'; if (e.muerto) return; e.hp -= d; e.tocado = t; const p = this.pega, contra = !hu && como != 'especial' && e.atk && (q || this.suelta) && Math.abs(e.atk.t - t) < this.abre; if (e.atk && !hu && this.corta(e, q, como, contra)) e.atk = null; if (contra) { e.hp -= d * (this.suelta ? 2 : 1); this.puntos += 200; } if (!hu && !e.atk) { e.atur = Math.max(e.atur, t + (q ? p?.fin ? .65 : .4 : .15)); e.vx = Math.sign(e.x - this.j.x || 1) * (q ? p?.emp ?? 4 : 1); if (q && p?.alza) e.lanza = { t, h: p.alza }; } this.emitir(hu ? 'humazo' : 'impacto', { q, x: e.x, y: e.y, contra, como, e, golpe: p?.k, fin: q && p?.fin }); this.enGolpe?.(e, q); if (e.hp <= 0) { e.muerto = t; e.vx = Math.sign(e.x - this.j.x || 1) * 7; this.bajas++; this.puntos += 250; if (q) this.vida = Math.min(100, this.vida + 1.5); this.emitir('baja', { e }); this.alBajar?.(e); } }
  cercanos(r = this.alcance, a = 1) { const { j } = this; return this.mal.filter((e) => !e.muerto && Math.abs(e.x - j.x) < r && Math.abs(e.y - j.y) < a * 1.05 && Math.abs(e.x) < 8 && !(TIPOS[e.tipo].vuela && !this.pegaAire)).sort((p, q) => (q.atk ? 1 : 0) - (p.atk ? 1 : 0) || Math.abs(p.x - j.x) - Math.abs(q.x - j.x)); }
  pulsar(b, t = this.t) { if (this.fin || (b != 'A' && b != 'B')) return; if (this.enSuper || this.j.esp) { this.j[b == 'A' ? 'toque' : 'toqueB'] = this.t; return; } const junto = this.junto(b, t); if (this.esSuper(b, t)) { if (this.j.x * this.j.mira > 3) this.j.mira *= -1; /* que no salga para afuera de la pantalla */ for (const e of this.mal) if (!e.muerto && Math.abs(e.x) < 8.6) this.herir(e, 9, 'perfecto', 'super'); return; } if (junto && this.humo >= COSTO) return this.lanzar(); if (b == 'A') this.golpear(t); else this.soplar(t); }
  /** A y B casi juntos */
  junto(b, t) { return t - (this.ult[b == 'A' ? 'B' : 'A'] ?? -9) < .09; }
  /** fuera de ritmo tambien entra, pero duele mucho menos */
  fuerza(q) { return q == 'perfecto' ? 2 : q ? 1.35 : .5; }
  /** el golpe que toca. A tiempo avanza la serie; si no, piña suelta. Se tira hacia el malo, asi siempre llega */
  golpear(t) {
    const { j, g } = this, G = this.golpes, apuro = this.t - Math.max(j.toque ?? -9, j.bola) < g.p * (j.erro ? RESPIRO : APURO); j.toque = this.t; if (this.t - j.golpe < .17) return; const pegado = this.t - j.golpe < g.p * PEGADO;
    const q = apuro ? null : this.juicio(t), n = (j.erro = !q, q) ? this.serie() % G.length : 0, p = G[n], l = this.cercanos(p.al ?? this.alcance, p.alto), e = l[0]; j.golpe = this.t; j.suelto = q ? 0 : 1 - (j.suelto ?? 0); j.g = { k: !q && !this.quien && j.suelto && G == GOLPES[0] ? 'cruzado' : p.k, q, pegado };
    if (e) j.mira = Math.sign(e.x - j.x) || 1; const mas = this.deCostado?.(p, q); if (!q) { j.combo = 0; this.racha = 0; }
    if (!p.quieto) this.embestir(e, .4); if (!e && !mas) { this.emitir('aire', { b: 'A' }); return; }
    if (q) { this.acierto(q, pegado ? .6 : 1, pegado ? .5 : 1); j.combo = n + 1; j.comboT = this.t; if (p.fin) { j.combo = 0; j.remate = this.t; } }
    this.pega = p; for (const o of !q || !p.todos ? l.slice(0, 1) : l.filter((o) => p.dos || (o.x - j.x) * j.mira >= 0)) this.herir(o, this.fuerza(q) * p.d * (q && pegado && !p.fin ? LIVIANO : 1), q, 'A');
    if (q && p.salpica) for (const o of l.slice(1)) this.herir(o, p.salpica, q, 'A'); this.pega = null; if (q && p.fin) this.emitir('remate', { k: p.k, x: e?.x ?? j.x + j.mira, y: e?.y ?? j.y });
  }
  /** da el paso hasta quedar a distancia de piña; dy: cuanto puede cambiar de fila */
  embestir(e, dy, hasta = .1) { const { j } = this, d = e ? Math.max(0, Math.abs(e.x - j.x) - 1.3) : .5; j.emb = { x: clamp(j.x + j.mira * d, AREA.x0, AREA.x1), y: clamp(j.y + (e ? clamp(e.y - j.y, -dy, dy) : 0), AREA.y0, AREA.y1), hasta: this.t + hasta }; }
  lanzar() { const { j, g, t } = this, E = ESPECIAL[this.quien]; this.humo -= COSTO; this.ult = {}; j.combo = 0; j.emb = null; j.esp = { k: E.k, t, n: 0, ya: [], prox: t, cae: E.k == 'bajon' ? caida(g, t) : -9 }; this.inv = Math.max(this.inv, t + g.p * 4); this.emitir('especial', { k: E.k, x: j.x, y: j.y }); }
  /** mientras dura no lo pueden lastimar */
  seguirEspecial() {
    const { j, g, t } = this, s = j.esp; if (!s) return; const E = ESPECIAL.find((e) => e.k == s.k), fuma = (e, d) => { this.herir(e, d, 'perfecto', 'especial'); e.lento = e.fumado = t + g.p * E.marea; }, fin = () => { j.esp = null; this.inv = t + .35; };
    if (s.k == 'bajon') { if (!s.ya.length && t >= s.cae) { s.ya.push(1); this.pega = { k: 'bajon', emp: 1.5, alza: 1.3, fin: 1 }; for (const e of this.mal) if (!e.muerto && Math.abs(e.x - j.x) < E.r && Math.abs(e.y - j.y) < E.ry) { fuma(e, E.d); e.atur = t + 1.1; } this.pega = null; this.nubes.push({ esp: 1, pj: this.turno, x: j.x, y: j.y, r: E.r, ry: E.ry, q: 'perfecto', d: E.nube.d, nace: t, tic: t + g.p, hasta: t + g.p * (E.nube.pulsos + .5) }); this.emitir('bajonazo', { x: j.x, y: j.y }); } if (t > s.cae + .38) fin(); return; }
    if (t < s.prox) return; if (s.n >= E.golpes.length) return fin(); const p = E.golpes[s.n], v = this.mal.filter((e) => !e.muerto && Math.abs(e.x) < 8.2).sort((a, b) => Math.abs(a.x - j.x) - Math.abs(b.x - j.x)), lado = Math.sign(v.reduce((n, e) => n + Math.sign(e.x - j.x), 0)) || j.mira, e = v.find((e) => !s.ya.includes(e.id)) ?? (p.otros && v.find((e) => (e.x - j.x) * lado > 0)) ?? v[0]; /* la humareda va para donde hay mas, y sin meterse entre ellos */
    if (e) { s.ya.push(e.id); j.mira = Math.sign(e.x - j.x) || 1; } if (!p.otros || !e || Math.abs(e.x - j.x) > 3) this.embestir(e, 9, .18); j.golpe = t; j.g = { k: p.k, q: 'perfecto' }; if (e) { this.pega = p; fuma(e, p.d); if (p.otros) for (const o of this.mal) if (o != e && !o.muerto && (o.x - j.x) * j.mira > 0 && Math.abs(o.x - j.x) < E.ancho && Math.abs(o.y - e.y) < 1.2) fuma(o, p.otros); this.pega = null; } else this.emitir('aire', { b: 'A' }); s.n++; s.prox = medioQueSigue(g, t);
  }
  /** el humo va en negras (la corchea, solo si es exacta): si no, convendria tirar humo sin parar */
  juicioB(t) { const { j } = this, a = this.t - (j.toqueB ?? -9) < this.g.p * RESPIRO; j.toqueB = this.t; const q = a ? null : this.juicio(t), d = this.desvio; return q && d.mitad ? Math.abs(d.err) <= VENTANA.perfecto * .8 * this.holgura ? 'bien' : null : q; }
  /** Briz: nube quieta que lastima en cada pulso y frena; no corta los ataques */
  nublar(t) { const { j, g } = this, q = this.juicioB(t); if (this.t - j.bola < g.p * 1.5) return; const e = this.blanco(); j.bola = this.t; if (e) j.mira = Math.sign(e.x - j.x) || 1; if (q) this.acierto(q, .6); else this.racha = 0; this.nubes = [...this.nubes.filter((n) => n.esp), { x: j.x + j.mira * (e ? clamp(Math.abs(e.x - j.x), 1.2, 3) : 1.8), y: e ? clamp(e.y, j.y - 1.1, j.y + 1.1) : j.y, q, d: q == 'perfecto' ? .8 : q ? .55 : .15, nace: this.t, tic: this.t, hasta: this.t + g.p * (q == 'perfecto' ? 3.9 : q ? 2.9 : .6) }]; this.emitir('bola', { q }); }
  ahumar() { const { t, g } = this; for (const n of this.nubes) { const l = this.mal.filter((e) => !e.muerto && Math.abs(e.x - n.x) < (n.r ?? 1.6) && Math.abs(e.y - n.y) < (n.ry ?? .95)); if (n.q) for (const e of l) e.lento = t + .1; if (t >= n.tic) { n.tic += g.p; for (const e of l) this.herir(e, n.d, n.q ? 'bien' : null, 'nube'); } } this.nubes = this.nubes.filter((n) => t < n.hasta); }
  /** el mas cercano, primero de los que tiene enfrente */
  blanco() { const { j } = this, d = (e) => (Math.sign(e.x - j.x) == j.mira ? 0 : 5) + Math.abs(e.x - j.x); return this.mal.filter((e) => !e.muerto && Math.abs(e.x) < 8.4).sort((a, b) => d(a) - d(b))[0]; }
  soplar(t) { if (this.quien) return this.nublar(t); const { j, g } = this, q = this.juicioB(t); if (this.t - j.bola < g.p * .4) return; j.bola = this.t; const e = this.blanco(); if (e) j.mira = Math.sign(e.x - j.x) || 1; if (q) this.acierto(q, .6); else this.racha = 0; this.bolas.push({ pj: this.turno, nace: this.t, x: j.x + j.mira * .8, y: e ? clamp(e.y, j.y - 1.1, j.y + 1.1) : j.y, v: j.mira * (q ? 10 : 4.5), q, d: q == 'perfecto' ? 1.7 : q ? 1.1 : .2, muere: this.t + (q ? 2 : .35) }); this.emitir('bola', { q }); }
}
