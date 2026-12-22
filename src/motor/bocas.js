// Del tiempo de cada letra a la forma de la boca (viene del corto Inspector Cobani).
import { FPS } from './lib.js';
// ---------- voz -> bocas
const VI = { a: 'A', e: 'E', i: 'I', y: 'I', o: 'O', u: 'U', w: 'U', m: 'M', b: 'M', p: 'M', v: 'M', f: 'F', l: 'L', n: 'L', t: 'L', d: 'L', r: 'L' };
const PICO = { a: 1, e: .75, i: .5, o: .85, u: .5 };
/** saca letras mudas: h, la u de que/qui/gue/gui, y la segunda l de ll */
const suena = (p) => p.letras.filter(([c], i, a) => { const x = a[i - 1]?.[0], n = a[i + 1]?.[0]; return !(c == 'h' || (c == 'u' && (x == 'q' || x == 'g') && (n == 'e' || n == 'i')) || (c == 'l' && x == 'l')); });
export function tracks(T, env) {
  const N = Math.ceil(T.duracion * FPS), tr = {}, pico = {};
  const cs = T.palabras.flatMap((p) => { const s = suena(p); return s.map((c, i) => { const n = s[i + 1]?.[0], voc = 'aeiou'.includes(c[0]) || (c[0] == 'y' && !n); return { q: p.quien, c: c[0] == 'y' && voc ? 'i' : c[0], v: VI[c[0]] ?? 'I', t: c[1], voc, last: i == s.length - 1 }; }); });
  cs.forEach((c, i) => {
    const n = cs[i + 1], a = tr[c.q] ??= new Array(N).fill('X'), b = pico[c.q] ??= new Float32Array(N), end = Math.min(n ? n.t : 1e9, c.t + (c.last ? 1.2 : .4)), f0 = Math.max(0, Math.round((c.t - .04) * FPS)); // la boca se adelanta 1 cuadro al sonido
    for (let f = f0; f < N && f / FPS < end - .04 + 1e-6; f++) { if (c.last && f > f0 + 3 && (env[f] ?? 0) < .12) break; a[f] = c.v; }
    if (!c.voc) return; const k = PICO[c.c], f1 = Math.max(f0 + 2, Math.round((end - .04) * FPS)); // el pico abre en cada vocal y cierra antes de la siguiente sílaba
    for (let f = f0; f < Math.min(N, f1); f++) { if (c.last && f > f0 + 3 && (env[f] ?? 0) < .12) break; b[f] = k; }
    if (n && !n.voc && b[f1 - 1] && n.t - c.t > .16) b[f1 - 1] = k * .55; if (f0 && !(cs[i - 1]?.voc && c.t - cs[i - 1].t < .15)) b[f0 - 1] = Math.min(b[f0 - 1], .12);
  });
  for (const a of Object.values(tr)) { let i = 0; while (i < N) { let j = i; while (j < N && a[j] == a[i]) j++; if (j - i < 2 && j < N && !'AEOUM'.includes(a[i])) a[j - 1] = a[j]; i = j; } } // las consonantes de 1 cuadro ceden; las vocales no
  const voz = (q, t) => tr[q]?.[Math.round(t * FPS)] ?? 'X'; voz.pico = (q, t) => pico[q]?.[Math.round(t * FPS)] ?? 0; return voz;
}

