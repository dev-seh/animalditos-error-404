// Grilla musical y juicio de tiempos. Puro: sin DOM ni audio, para poder probarlo en Node.
export const VENTANA = { perfecto: .065, bien: .13 };
export class Grilla {
  constructor(bpm, t0) { this.p = 60 / bpm; this.t0 = t0; }
  t(k) { return this.t0 + k * this.p; }              // segundo del pulso k
  k(t) { return (t - this.t0) / this.p; }             // pulso (con decimales) del segundo t
  error(t, div = 1) { const k = this.k(t) * div; return (k - Math.round(k)) * this.p / div; }
}
/** err en segundos; k agranda la ventana */
export const juzgar = (err, k = 1) => Math.abs(err) <= VENTANA.perfecto * k ? 'perfecto' : Math.abs(err) <= VENTANA.bien * k ? 'bien' : null;
