// Grilla musical y juicio de tiempos. Puro: sin DOM ni audio, para poder probarlo en Node.
/** segundos para cada lado. bien: notas. libre: pegar en el pulso sin una nota que lo marque (mas grande seria regalar la mitad del compas). temprano: hasta donde se avisa que te adelantaste */
export const VENTANA = { perfecto: .065, bien: .15, libre: .13, temprano: .1 };
export class Grilla {
  constructor(bpm, t0) { this.p = 60 / bpm; this.t0 = t0; }
  t(k) { return this.t0 + k * this.p; }              // segundo del pulso k
  k(t) { return (t - this.t0) / this.p; }             // pulso (con decimales) del segundo t
  error(t, div = 1) { const k = this.k(t) * div; return (k - Math.round(k)) * this.p / div; }   // negativo = antes, positivo = tarde
}
/** err en segundos; k agranda la ventana */
export const juzgar = (err, k = 1, bien = VENTANA.bien) => Math.abs(err) <= VENTANA.perfecto * k ? 'perfecto' : Math.abs(err) <= bien * k ? 'bien' : null;
const medio = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2; };
/** errores (s) de los toques sobre el metronomo -> retraso en ms para las opciones, o null si son pocos o muy desparejos */
export const calibrar = (errs, min = 8) => { if (errs.length < min) return null; const m = medio(errs); if (medio(errs.map((e) => Math.abs(e - m))) > .045) return null; return Math.min(250, Math.max(-150, Math.round(m * 200) * 5)); };
