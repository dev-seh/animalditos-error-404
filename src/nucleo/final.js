// Cuando se termina de jugar y empieza la escena final. Sale de lo que se escucha del tema, no del largo del archivo.
import { Grilla } from './ritmo.js';
/** segundos de musica que como minimo le quedan a la escena */
export const MINIMO = 6;
/** forma del nivel: cada cuantos compases puede cortar, y desde cual se cuenta (13: rondas de 4; 16: microjuegos de 2) */
export const FORMA = { '13': { cada: 4, desde: 1 }, '16': { cada: 2 }, '17': { t0: 2.757 } };
/** ultimo comienzo de compas que deja MINIMO segundos antes de fin */
export function corte(id, g, fin = g.dur) { const { cada = 1, desde = 0, t0 = g.t0 } = FORMA[id] ?? {}, G = new Grilla(g.bpm, t0), c = desde + Math.floor((G.k(fin - MINIMO) / 4 - desde) / cada + 1e-9) * cada; return { c, t: G.t(c * 4) }; }
/** la grilla del tema con el largo que se juega; las reglas terminan una decima antes de dur */
export const jugable = (id, g, fin) => ({ ...g, dur: corte(id, g, fin).t + .1 });
/** ultimo segundo que se escucha. canales: [Float32Array], sr: muestras por segundo */
export function finOido(canales, sr, piso = .03) {
  const w = Math.round(sr * .05), n = Math.floor(Math.min(...canales.map((c) => c.length)) / w), e = new Float32Array(n); let max = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (const c of canales) for (let k = i * w, z = k + w; k < z; k += 8) s += c[k] * c[k]; e[i] = Math.sqrt(s / (w / 8)); if (e[i] > max) max = e[i]; }
  let i = n - 1; while (i > 0 && e[i] < max * piso) i--; return (i + 1) * w / sr;
}
