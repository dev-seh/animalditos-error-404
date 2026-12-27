// Que cartel se ve en cada momento. Los nombres de parte que son letra salen cuando se cantan (data/niveles/frases.json: n = nombre, t = segundo de cada palabra, fin); los demas, al empezar la parte.
/** cuanto queda en pantalla despues de la ultima palabra */
export const QUEDA = .9;
export class Carteles {
  /** partes: [{nombre, t}]; frases: las cantadas de este tema. */
  constructor(partes, frases = []) {
    const canta = new Set(frases.map((f) => f.n)); this.frases = [...frases].sort((a, b) => a.t[0] - b.t[0]).map((f) => ({ ...f, palabras: f.n.split(' ') }));
    this.nombres = [...this.frases.map((f) => ({ n: f.n, t: f.t[0] })), ...partes.filter((p) => !canta.has(p.nombre)).map((p) => ({ n: p.nombre, t: p == partes[0] ? -1e9 : p.t, parte: 1 }))].sort((a, b) => a.t - b.t);
  }
  canta(nombre) { return this.frases.some((f) => f.n == nombre); }
  /** lo ultimo que se dijo o la parte que empezo */
  nombre(t) { return this.nombres.findLast((x) => t >= x.t)?.n ?? ''; }
  /** la frase que se esta cantando: {f, van: palabras que ya se dijeron, op: opacidad} o null */
  ahora(t) { const f = this.frases.findLast((x) => t >= x.t[0]); if (!f || t >= f.fin + QUEDA) return null; return { f, van: f.t.filter((x) => t >= x).length, op: Math.min(1, (f.fin + QUEDA - t) / .25) }; }
}
