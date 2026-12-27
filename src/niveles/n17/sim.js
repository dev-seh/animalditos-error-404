// Reglas de la pelea, sin graficos ni audio. Todo sale de t (segundo del tema), los controles y la partitura.
import { Grilla, juzgar, juzgarLibre, VENTANA } from '../../nucleo/ritmo.js';
import { BPM, FASES, ataques } from './partitura.js'; import { deADos, NADA } from '../../nucleo/dos.js'; import { ESPECIAL, COSTO as CUESTA, AGUANTA, APURO, RESPIRO, PEGADO, LIVIANO, GOLPES, medioQueSigue, caida } from '../../nucleo/golpes.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), X = 6.1, XC = 5.7, VEL = 4.8, ALTO = 2.4;
const COSTO = { H: 19, L: 17, P: 21, S: 13, R: 17 }, GOLPE = { perfecto: 1.6, bien: 1.05, null: .35 }, SERIE = [[1, 1.1, 1.3, 2.2], [1.1, 1.2, 1.3, 1.9]], ESP = { bajon: 3.8, arrebato: [.9, .9, .9, 1.5] }, BOLA = { perfecto: 2.1, bien: 1.2, null: 0 };
export class Sim {
  constructor({ t0 = 2.757, dificultad = 1, dur = 156.1, quien = 0, coop = false } = {}) { this.quien = coop ? 0 : quien; this.coop = coop; this.quienes = [0, 1]; this.turno = 0; this.dur = dur; this.g = new Grilla(BPM, t0); this.dif = dificultad; this.puntos = 0; this.mejorRacha = 0; this.cuenta = { perfecto: 0, bien: 0, mal: 0 }; this.caidas = 0; this.desde(0); }
  tc(c) { return this.g.t(c * 4); }
  /** 0 Seh: piñas y patadas en serie y bola rapida. 1 Briz: golpes largos y pesados, y nube lenta que se come los casquillos */
  get golpes() { return GOLPES[this.quien]; }
  get nomEspecial() { return ESPECIAL[this.quien].nombre; }
  serie(j = this.j) { return this.t - j.comboT < this.g.p * AGUANTA ? j.combo : 0; }
  get cambiable() { return true; }
  estilo(q, n) { return q ? `BRIZ: golpes largos y pesados (${n.A}), nube que frena casquillos (${n.B})` : `SEH: piñas y patadas en serie (${n.A}) y bola rápida (${n.B})`; }
  cambiar() { if (this.fin || this.enSuper || (this.js ?? [this.j]).some((j) => j.esp) || this.t < this.j.atur || this.t < this.cambioT + this.g.p * .5) return false; this.cambioT = this.t; if (this.coop) { this.quienes.reverse(); this.quien = this.quienes[this.turno]; for (const j of this.js) j.combo = 0; } else this.quien ^= 1; this.j.combo = 0; this.emitir('cambio', { quien: this.quien }); return true; }
  get cuerpos() { return true; }
  desde(i) { this.cambioT = -9; const f = FASES[i]; this.t = this.ini = this.tc(f.c) - (i ? this.g.p * 4 : 0); this.fin = null; this.ev = []; this.racha = 0; this.ult = {}; this.desvio = null; if (i && this.guardado) { this.puntos = this.guardado.puntos; this.humo = this.guardado.humo; } else this.humo = 0; this.entrar(i); const k0 = this.g.k(this.t) + 1.99; this.cola = ataques().filter((a) => a.k >= k0); this.sig = 0; this.act = []; }
  entrar(i) { this.fase = i; const f = FASES[i]; this.vida = 100; this.jefe = this.hp = (f.hp ?? 1) * (this.coop ? 1.8 : 1); this.ko = null; this.proy = []; this.super = -9; this.j = { x: -3.6, y: 0, vy: 0, v: 0, aire: false, agacha: false, guardia: null, golpe: -9, tipo: '', combo: 0, comboT: -9, inv: -9, atur: -9, cortina: -9, bolaT: -9, mira: 1, g: null, emb: null, esp: null, remate: -9 }; if (this.coop) { this.turno = 0; this.quien = this.quienes[0]; this.guardaJ = [0, 1].map(() => ({ ult: {} })); this.ult = {}; this.js = [this.j, { ...this.j, x: -5.4 }]; } this.c = { x: 3.6, abierto: -9, tocado: -9, mira: -1, r: 0 }; }
  emitir(tipo, d = {}) { this.ev.push({ tipo, t: this.t, pj: this.turno, ...d }); }
  get holgura() { return this.dif < 1 ? 1.35 : 1; }
  get control() { return this.t >= this.tc(FASES[this.fase].control) && this.t >= this.j.atur && !this.enSuper && !this.j.esp; }
  get enSuper() { return this.t < this.super; }
  acierto(q) { this.cuenta[q]++; this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha); this.puntos += Math.round((q == 'perfecto' ? 300 : 100) * (1 + Math.min(this.racha, 40) / 20)); this.humo = Math.min(100, this.humo + (q == 'perfecto' ? 5 : 2)); }
  /** devuelve true si entro */
  recibir(tipo, dx) { const { j } = this; if (j.esp || this.t < j.inv || this.t < j.cortina || this.enSuper || this.ko != null) return false;
    if (j.guardia != null && !j.aire && tipo != 'L' && tipo != 'R') { const parry = this.t - j.guardia <= (VENTANA.libre + .05) * this.holgura; if (parry) { this.acierto('perfecto'); this.humo = Math.min(100, this.humo + 6); this.c.abierto = Math.max(this.c.abierto, this.t + this.g.p * 2); this.emitir('parry', { q: 'perfecto' }); } else { this.vida -= 3 * this.dif; this.emitir('cubre'); } j.v = dx * 3; }
    else { this.vida -= COSTO[tipo] * this.dif * (this.coop ? .65 : 1); this.cuenta.mal++; this.racha = 0; j.combo = 0; j.inv = this.t + .75; j.atur = this.t + .28; j.v = dx * 7; this.emitir('dano', { de: tipo }); }
    if (this.vida <= 0) this.perder('apagado'); return true; }
  perder(q) { this.vida = Math.max(0, this.vida); this.fin = q; this.caidas++; this.emitir(q); }
  pegar(d, x) { const { c } = this; c.tocado = this.t; if (this.ko != null) { this.puntos += 150; return; } this.jefe -= d * (this.t < c.abierto ? 1.5 : 1) * (this.dif < 1 ? 1.4 : 1); if (this.jefe <= 0) { this.jefe = 0; this.ko = this.t; this.act = this.act.filter((a) => a.tipo == 'nota'); this.proy = this.proy.filter((p) => p.de == 'j'); this.puntos += 2000 + Math.round(this.vida * 20); this.emitir('ko', { ultimo: this.fase == 3 }); } }
  avanzar(t, mov = { x: 0, y: 0 }) { while (this.t < t - 1e-9 && !this.fin) this.paso(Math.min(t, this.t + 1 / 120), mov); }
  moverJ(dt, mov) {
    const { j, c, g, t } = this, lib = this.control, lado = Math.sign(c.x - j.x) || 1; if (j.emb) { j.x += (clamp(j.emb.x, -X, X) - j.x) * (1 - Math.exp(-dt * 34)); if (t > j.emb.hasta) j.emb = null; }
    if (!j.aire) j.mira = lado; j.agacha = lib && !j.aire && mov.y < -.5; const atras = lib && !j.aire && mov.x * lado < -.35; if (atras) j.guardia ??= t; else j.guardia = null;
    if (lib && !j.aire && mov.y > .5 && !j.saltoPulsado) { j.aire = true; j.y = .001; j.vy = 4 * ALTO / g.p; j.vx0 = mov.x; this.emitir('salto'); } j.saltoPulsado = mov.y > .5;   // un salto dura justo un pulso
    if (j.aire) { j.vy -= 8 * ALTO / g.p ** 2 * dt; j.y += j.vy * dt; if (j.y <= 0) { j.y = 0; j.aire = false; this.emitir('cae'); } }
    const quiere = lib && !j.agacha && t > j.golpe + .12 ? mov.x * VEL * (atras ? .75 : 1) : 0; j.v += (quiere - j.v) * (1 - Math.exp(-dt * (lib ? 24 : 7))); j.x = clamp(j.x + j.v * dt, -X, X);
  }
  paso(t, mov) {
    const dt = t - this.t, { g } = this, F = FASES[this.fase]; this.t = t;
    if (t >= this.tc(F.fin) && !(this.fase == 3 && this.ko != null)) { if (F.round && this.ko == null) return this.perder('tiempo'); this.guardado = { puntos: this.puntos, humo: this.humo }; this.act = []; this.entrar(this.fase + 1); this.emitir('fase', { fase: this.fase }); }
    if (this.fase == 3 && this.ko != null && t >= Math.max(this.dur - .1, this.ko + 1.2)) { this.fin = 'ganaste'; this.emitir('ganaste'); return; }
    const { c } = this; for (const i of this.indices) this.como(i, () => { this.seguirEspecial(); this.moverJ(dt, i ? mov.dos ?? NADA : mov); });
    // partitura
    while (this.sig < this.cola.length && g.t(this.cola[this.sig].k - (this.cola[this.sig].tipo == 'nota' ? 1.5 : 2)) <= t) { const a = this.cola[this.sig++]; if (a.tipo != 'nota' && this.ko != null) continue; a.t = g.t(a.k); a.nace = t; a.pj = this.coop ? this.sig % 2 : 0; a.muere = a.t + g.p; this.act.push(a); this.emitir('nace', { a }); }
    // Cobani: se acomoda, y se acerca justo antes de pegar
    const at = this.act.filter((a) => 'HLP'.includes(a.tipo) && !a.listo).sort((a, b) => a.t - b.t)[0]; const carga = at?.tipo == 'P' && t >= at.t - g.p * .55, cerca0 = this.coop && Math.abs(this.js[1].x - c.x) < Math.abs(this.js[0].x - c.x) ? 1 : 0, j = this.js?.[at ? at.pj : cerca0] ?? this.j;
    if (this.ko == null && !this.enSuper) { if (carga) { if (at.x0 == null) { at.x0 = c.x; at.dir = Math.sign(j.x - c.x) || -1; at.x1 = clamp(j.x + at.dir * 4.2, -XC, XC); } c.x = at.x0 + (at.x1 - at.x0) * clamp((t - at.t + g.p * .55) / (g.p * 1.0), 0, 1); }
      else { c.mira = j.x < c.x ? -1 : 1; const cerca = at && at.tipo != 'P' && t > at.t - g.p * 1.1, dist = cerca ? 2.1 : 4.6, dest = clamp(j.x - c.mira * dist, -XC, XC), v = t < c.abierto && !cerca ? 0 : cerca ? 9 : 2.6; c.x += clamp(dest - c.x, -v * dt, v * dt); } }
    for (const j of this.js ?? [this.j]) if (!j.aire && !carga && this.ko == null && Math.abs(c.x - j.x) < 1.45) { const s = Math.sign(c.x - j.x) || 1, q = 1.45 - Math.abs(c.x - j.x); c.x = clamp(c.x + s * q / 2, -XC, XC); j.x = clamp(j.x - s * q / 2, -X, X); }
    for (const a of this.act) this.como(a.pj, () => this.correr(a, carga)); this.act = this.act.filter((a) => t < a.muere);
    // proyectiles
    for (const p of this.proy) { p.x += p.v * dt; p.y += (p.vy ?? 0) * dt; if (p.muere && t > p.muere) p.fuera = 1; if (Math.abs(p.x) > 9 || p.y < .1) p.fuera = 1; }
    for (const p of this.proy) if (p.de == 'j' && !p.fuera) { for (const q of this.proy) if (q.de == 'c' && !q.fuera && Math.abs(q.x - p.x) < (p.nube ? 1.25 : .85) && Math.abs(q.y - p.y) < .9) { q.fuera = 1; if (p.q != 'perfecto' && !p.nube) p.fuera = 1; this.puntos += 200; this.humo = Math.min(100, this.humo + 4); this.emitir('choque', { x: q.x, y: q.y }); } if (!p.fuera && Math.abs(p.x - c.x) < 1.05 && p.y < 3.4) { p.fuera = 1; this.pegar(BOLA[p.q] * (p.nube ? 1.25 : 1)); this.emitir('impacto', { q: p.q, x: c.x, y: p.y, bola: 1 }); } }
      else if (p.de == 'c') for (const i of this.indices) this.como(i, () => { const { j } = this; if (p.fuera || Math.abs(p.x - j.x) >= .55) return; const arriba = j.y > p.y + .1, abajo = j.agacha; if (!arriba && !abajo && this.recibir('S', Math.sign(p.v))) p.fuera = 1; });
    this.proy = this.proy.filter((p) => !p.fuera);
  }
  alcanza(en, tipo, x, d) { let dio = false; for (const i of this.indices) this.como(i, () => { if (en(this.j)) { dio = true; this.recibir(tipo, Math.sign(this.j.x - x) || d); } }); if (!dio) { this.acierto('bien'); this.emitir('esquive', { q: 'bien' }); } }
  correr(a, carga) {
    const { j, c, g, t } = this, gr = .05; if (a.listo) return;
    if (a.tipo == 'H' || a.tipo == 'L') { if (t < a.t + gr) return; a.listo = 1; c.abierto = Math.max(c.abierto, t + g.p * 1.5); this.emitir('swing', { a }); this.alcanza((j) => Math.abs(c.x - j.x) < 3 && !(a.tipo == 'H' ? j.agacha : j.y > .3), a.tipo, c.x, -1); }
    if (a.tipo == 'P') { if (carga) for (const i of this.indices) this.como(i, () => { const { j } = this; if (!a['toco' + i] && Math.abs(c.x - j.x) < 1.15 && j.y < 1.1) { a.toco = a['toco' + i] = 1; this.recibir('P', a.dir); } }); if (t >= a.t + g.p * .45) { a.listo = 1; c.abierto = t + g.p * 1.6; if (!a.toco) { this.acierto('bien'); this.emitir('esquive', { q: 'bien' }); } } }
    if (a.tipo == 'S' && t >= a.t - g.p) { a.listo = 1; const d = Math.sign(j.x - c.x) || -1; this.proy.push({ de: 'c', x: c.x + d * 1.1, y: 1.35, v: d * Math.max(5.5, (Math.abs(j.x - c.x) - 1.1) / g.p) }); this.emitir('dispara'); }
    if (a.tipo == 'R') { if (a.x == null && t >= a.t - g.p) a.x = j.x; if (t >= a.t) { a.listo = 1; this.emitir('talco', { x: a.x }); this.alcanza((j) => Math.abs(j.x - a.x) < 1.15, 'R', a.x, 1); } }
    if (a.tipo == 'nota' && t >= a.t + VENTANA.bien * this.holgura) { a.listo = 1; this.racha = 0; this.cuenta.mal++; this.emitir('errada'); }
  }
  pulsar(b, t = this.t) {
    if (this.fin || (b != 'A' && b != 'B')) return; const { j, c, g } = this, junto = t - (this.ult[b == 'A' ? 'B' : 'A'] ?? -9) < .09; this.ult[b] = t;
    if (this.fase == 2) { const a = this.act.find((n) => n.tipo == 'nota' && !n.listo && Math.abs(t - n.t) <= VENTANA.bien * this.holgura); if (a && b == 'A') { a.listo = 1; const q = juzgar(t - a.t, this.holgura); this.desvio = { err: t - a.t, q, t: this.t }; this.acierto(q); this.humo = Math.min(100, this.humo + 6); j.golpe = this.t; this.emitir('seca', { q }); } return; }
    if (!this.control) return; const { q: q0, err } = juzgarLibre(g, t, this.holgura), apuro = b == 'A' && this.t - (j.toque ?? -9) < g.p * (j.erro ? RESPIRO : APURO), q = apuro ? null : q0; if (b == 'A') { j.toque = this.t; j.erro = !q; } this.desvio = { err, q, t: this.t, pj: this.turno };   // vale en negras y en corcheas
    if (junto && this.humo >= 100 && this.ko == null) { this.humo = 0; this.super = this.t + g.p * 3; this.superDe = this.turno; j.inv = this.super + .3; j.aire = false; j.y = 0; this.emitir('super'); this.pegar(9); return; }
    if (junto && this.humo >= CUESTA && this.ko == null) { const k = ESPECIAL[this.quien].k; this.humo -= CUESTA; this.ult = {}; j.combo = 0; j.aire = false; j.y = 0; j.esp = { k, t: this.t, n: 0, prox: this.t, cae: k == 'bajon' ? caida(g, this.t) : -9 }; if (k == 'bajon') j.emb = { x: c.x - j.mira * 1.5, hasta: j.esp.cae }; this.emitir('especial', { k }); return; }
    if (b == 'A') { const z = this.quien; if (this.t - j.golpe < .17) return; const pegado = this.t - j.golpe < g.p * PEGADO; j.golpe = this.t; const llega = Math.abs(c.x - j.x) < (j.aire ? 2.5 : 2.75) + (z ? .6 : 0);
      const n = q ? this.serie() % SERIE[z].length : 0, fin = q && n == SERIE[z].length - 1; j.suelto = q ? 0 : 1 - (j.suelto ?? 0); j.g = { k: j.aire ? 'voladora' : j.agacha ? 'barrida' : !q && !z && j.suelto ? 'cruzado' : GOLPES[z][n].k, q, pegado }; if (!llega) { if (!q) j.combo = 0; this.emitir('aire'); return; } if (q) { j.combo = n + 1; j.comboT = this.t; if (fin) { j.combo = 0; j.remate = this.t; } } else j.combo = 0; if (q) this.acierto(q, pegado ? .6 : 1, pegado ? .5 : 1); else this.racha = 0; this.pegar(GOLPE[q] * SERIE[z][n] * (q && pegado && !fin ? LIVIANO : 1)); if (fin) this.emitir('remate', { k: j.g.k }); this.emitir('impacto', { q, fin, golpe: j.g.k, x: c.x, y: j.aire ? 2.4 : j.agacha ? .6 : 1.8 }); return; }
    if (j.agacha && this.humo >= 15) { this.humo -= 15; j.cortina = this.t + g.p * 1.1; this.emitir('cortina'); return; }
    if (this.quien) { if (this.t - j.bolaT < g.p * 1.4) return; j.bolaT = this.t; if (q) this.acierto(q); else this.racha = 0; this.proy.push({ de: 'j', nube: 1, q, x: j.x + j.mira * 1.1, y: 1.5, v: j.mira * (q ? 3.6 : 2), muere: this.t + (q ? g.p * 2.2 : .35) }); this.emitir('bola', { q }); return; }
    if (this.t - j.bolaT < g.p * .45 || this.proy.filter((p) => p.de == 'j' && !p.nube).length >= 2) return; j.bolaT = this.t; if (q) this.acierto(q); else this.racha = 0;
    this.proy.push({ de: 'j', q, x: j.x + j.mira * .9, y: j.y + 1.5, v: j.mira * (q == 'perfecto' ? 10.5 : q ? 8.5 : 4), vy: j.aire ? -3.2 : 0, muere: q ? null : this.t + .35 }); this.emitir('bola', { q });
  }
  /** arrebato: cuatro bocanadas en la cara, una por medio pulso. bajon: cae al lado de Cobani en el pulso, larga todo el humo y lo deja mareado */
  seguirEspecial() {
    const { j, c, g, t } = this, s = j.esp; if (!s) return; const fin = () => { j.esp = null; j.inv = t + .35; }, da = (d, k, fin) => { if (Math.abs(c.x - j.x) < 4.2) { this.pegar(d); this.emitir('impacto', { q: 'perfecto', x: c.x, y: k == 'bajon' ? 1.4 : 2.5, golpe: k, fin, esp: 1 }); } };
    if (s.k == 'bajon') { if (!s.n && t >= s.cae) { s.n = 1; da(ESP.bajon, 'bajon', 1); if (this.ko == null) c.abierto = Math.max(c.abierto, t + g.p * 2); this.emitir('bajonazo', { x: j.x }); } if (t > s.cae + .38) fin(); return; }
    if (t < s.prox) return; const l = ESPECIAL.find((e) => e.k == s.k).golpes; if (s.n >= l.length) return fin(); const p = l[s.n]; j.mira = Math.sign(c.x - j.x) || 1; j.emb = { x: c.x - j.mira * 1.6, hasta: t + .18 }; j.golpe = t; j.g = { k: p.k, q: 'perfecto' }; da(ESP.arrebato[s.n], p.k, p.fin); s.n++; s.prox = medioQueSigue(g, t);
  }
  soltar() {}
  rango() { const n = this.cuenta.perfecto + this.cuenta.bien + this.cuenta.mal, p = n ? (this.cuenta.perfecto + this.cuenta.bien * .7) / n : 0; return this.caidas == 0 && p > .85 ? 'S' : p > .72 ? 'A' : p > .55 ? 'B' : 'C'; }
}
deADos(Sim);
