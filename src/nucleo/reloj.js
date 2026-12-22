// Reloj del tema: suaviza ctx.currentTime (que avanza a saltos) con performance.now y descuenta la latencia de salida.
export class Reloj {
  constructor(ahora = () => performance.now()) { this.ahora = ahora; this.off = null; this.lat = 0; this.cal = 0; }
  reset() { this.off = null; }
  /** crudo = segundo del tema segun el audio. Devuelve lo que se ESCUCHA ahora */
  leer(crudo) { const p = this.ahora() / 1000, o = crudo - p; if (this.off == null || Math.abs(o - this.off) > .05) this.off = o; else this.off += (o - this.off) * .05; return p + this.off - this.lat - this.cal; }
  /** segundo del tema en que ocurrio un evento de entrada (event.timeStamp, ms) */
  de(ms) { return ms / 1000 + (this.off ?? 0) - this.lat - this.cal; }
}
