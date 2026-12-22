// De a dos en la misma pantalla. Las reglas siempre hablan de this.j y this.quien: como(i, f) corre f poniendose en el lugar del jugador i.
// Vida, humo, racha y puntos son compartidos. Solo no cambia nada: hay un unico jugador, el 0.
export const NADA = { x: 0, y: 0 };
export const juntar = (a, b = NADA) => { const x = a.x + b.x, y = a.y + b.y, m = Math.max(1, Math.hypot(x, y)); return { x: x / m, y: y / m }; };
export const deADos = (C) => Object.defineProperties(C.prototype, Object.getOwnPropertyDescriptors({
  get indices() { return this.coop && this.js ? [0, 1] : [0]; },
  ponerse(i) { const g = this.guardaJ; g[this.turno] = { ult: this.ult, inv: this.inv }; this.turno = i; this.ult = g[i].ult; this.inv = g[i].inv; this.j = this.js[i]; if (this.cuerpos) this.b = this.js[1 - i]; this.quien = this.quienes[i]; },
  como(i, f) { if (!this.coop || !this.js || i == this.turno) return f(); const a = this.turno; this.ponerse(i); try { return f(); } finally { this.ponerse(a); } },
  /** lastima a cada jugador que cumple en(j); si no agarra a ninguno, cuenta como esquive */
  barrer(en, n, d) { let dio = false; for (const i of this.indices) this.como(i, () => { if (en(this.j)) { dio = true; this.danar(n, { x: this.j.x, ...d }); } }); if (!dio) { this.acierto('bien'); this.emitir('esquive', { q: 'bien' }); } },
  /** boton del jugador i. Donde no hay dos cuerpos ni dos estilos, el primero es la A y el segundo la B */
  pulsarDe(i, b, t = this.t) { return !this.coop ? this.pulsar(b, t) : this.js ? this.como(i, () => this.pulsar(b, t)) : this.pulsar(i ? 'B' : 'A', t); },
  soltarDe(i, b) { return !this.coop ? this.soltar(b) : this.js ? this.como(i, () => this.soltar(b)) : this.soltar(i ? 'B' : 'A'); },
}));
