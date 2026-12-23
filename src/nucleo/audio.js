// Tema en dos pistas (voz y banda) en un solo reloj, mas efectos sintetizados.
import { Reloj } from './reloj.js'; import { finOido } from './final.js';
export class Audio {
  constructor() { const C = window.AudioContext ?? window.webkitAudioContext, c = this.c = new C({ latencyHint: 'interactive' }); this.reloj = new Reloj();
    const g = (a, v = 1) => { const n = c.createGain(); n.gain.value = v; n.connect(a); return n; };
    this.lim = c.createDynamicsCompressor(); this.lim.threshold.value = -3; this.lim.ratio.value = 12; this.lim.connect(c.destination);
    this.master = g(this.lim); this.mus = g(this.master, .85); this.sfx = g(this.master, .8); this.filtro = c.createBiquadFilter(); this.filtro.type = 'lowpass'; this.filtro.frequency.value = 20000; this.filtro.connect(this.mus); this.gVoz = g(this.filtro); this.gBanda = g(this.mus);
    const n = this.ruidoB = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.src = []; this.sonando = false; this.pos = 0; }
  async cargar(voz, banda) { const f = async (u) => { const r = await fetch(u); if (!r.ok) throw Error('no se pudo cargar ' + u); return this.c.decodeAudioData(await r.arrayBuffer()); }; [this.bVoz, this.bBanda] = await Promise.all([f(voz), f(banda)]); this.dur = this.bBanda.duration; this.finOido = finOido([this.bVoz, this.bBanda].map((b) => b.getChannelData(0)), this.bBanda.sampleRate); }
  despertar() { return Promise.race([this.c.resume(), new Promise((r) => setTimeout(r, 400))]); }
  volumen(m, s) { this.mus.gain.value = m * m; this.sfx.gain.value = s * s; }
  async tocar(desde) { this.parar(); await this.c.resume(); const c = this.c, t = c.currentTime + .06; this.t0 = t - desde; this.src = [[this.bVoz, this.gVoz], [this.bBanda, this.gBanda]].map(([b, g]) => { const s = c.createBufferSource(); s.buffer = b; s.connect(g); s.start(t, Math.max(0, desde)); return s; }); this.reloj.reset(); this.reloj.lat = this.latencia; this.sonando = true; this.voz(true, 0); }
  parar() { for (const s of this.src) { try { s.stop(); } catch {} s.disconnect(); } if (this.sonando) this.pos = this.tiempo(); this.src = []; this.sonando = false; }
  /** lo que tarda en salir el sonido; con Bluetooth cambia o llega tarde, por eso se vuelve a leer mientras suena y se acerca de a poco */
  get latencia() { return Math.min(.3, this.c.outputLatency || this.c.baseLatency || 0); }
  /** golpe de metronomo en el segundo t del contexto. Va directo al master: calibrar funciona aunque los efectos esten en cero */
  clic(t, fuerte) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = 'square'; o.frequency.value = fuerte ? 1500 : 1000; g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(g).connect(this.master); o.start(t); o.stop(t + .08); return o; }
  tiempo() { if (this.sonando) this.reloj.lat += (this.latencia - this.reloj.lat) * .02; return this.sonando ? this.reloj.leer(this.c.currentTime - this.t0) : this.pos; }
  /** bien=false ahoga la voz; true la devuelve */
  voz(bien, rampa = .12) { const t = this.c.currentTime; for (const [p, v] of [[this.filtro.frequency, bien ? 20000 : 420], [this.gVoz.gain, bien ? 1 : .55]]) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(.001, rampa)); } }
  // ---------- efectos. cuando = segundo del tema, o nada para ya
  _t(cuando) { return Math.max(this.c.currentTime, cuando == null ? 0 : this.t0 + cuando); }
  tono(f0, f1, dur, v = .3, tipo = 'sine', cuando) { const t = this._t(cuando), o = this.c.createOscillator(), g = this.c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + dur + .02); }
  ruido(f, dur, v = .3, tipo = 'bandpass', cuando, f1 = f, q = 1) { const t = this._t(cuando), s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.ruidoB; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b).connect(g).connect(this.sfx); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
  fx(n, cuando) { const T = (...a) => this.tono(...a, cuando), N = (f, d, v, k, f1, q) => this.ruido(f, d, v, k, cuando, f1, q); ({
    aviso: () => T(620, 540, .09, .16, 'square'), aviso2: () => T(880, 760, .09, .2, 'square'), sirena: () => { T(500, 950, .3, .1, 'sawtooth'); },
    golpe: () => { T(170, 45, .2, .7); N(1800, .07, .4, 'highpass'); }, soplido: () => N(900, .13, .26, 'bandpass', 2400, 1.2), humazo: () => { T(210, 75, .13, .42, 'triangle'); N(800, .16, .34, 'lowpass', 300); }, humazo2: () => { T(150, 50, .2, .55); N(600, .26, .4, 'lowpass', 200); }, pina: () => { T(260, 70, .14, .55, 'triangle'); N(2600, .06, .35, 'bandpass'); }, perfecto: () => { T(1320, 1760, .12, .16, 'triangle'); },
    caer: () => { T(130, 60, .12, .4); N(500, .08, .2, 'lowpass'); }, dano: () => { T(300, 80, .3, .4, 'sawtooth'); N(900, .2, .4, 'lowpass'); }, casquillo: () => { T(2400, 1900, .09, .12, 'triangle'); }, seca: () => N(2500, .45, .28, 'bandpass', 5200, 2),
    motor: () => { T(90, 140, .5, .35, 'sawtooth'); N(600, .5, .3, 'bandpass', 250); }, polvo: () => N(1200, .3, .4, 'bandpass', 300), co: () => T(520, 700, .13, .32, 'square'), ro: () => T(760, 980, .16, .32, 'square'), brote: () => T(300, 900, .18, .22, 'triangle'),
    moneda: () => { T(990, 990, .07, .16, 'square'); this.tono(1320, 1320, .16, .16, 'square', (cuando ?? this.c.currentTime - (this.t0 ?? 0)) + .07); }, luz: () => T(660, 1100, .22, .1), om: () => { T(110, 104, .9, .4); T(165, 156, .9, .2); }, soplito: () => N(500, .5, .08, 'bandpass', 1400), toque: () => T(420, 380, .05, .16, 'triangle'), errada: () => T(180, 110, .16, .3, 'square'), soplo: () => N(700, .16, .22, 'bandpass', 1800), bola: () => { N(500, .32, .4, 'bandpass', 2200, 1.5); T(180, 320, .2, .22); }, tiro: () => { T(700, 200, .12, .3, 'square'); N(3000, .08, .3, 'highpass'); }, salto: () => T(240, 480, .12, .14, 'triangle'), pisa: () => N(300, .07, .22, 'lowpass'),
    viaje: () => { T(200, 1200, .7, .2, 'triangle'); N(400, .8, .3, 'bandpass', 4000, 3); }, apagon: () => { T(400, 40, 1.1, .4, 'sawtooth'); N(3000, .9, .3, 'lowpass', 120); } })[n]?.(); }
}
