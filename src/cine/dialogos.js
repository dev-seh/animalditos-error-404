// Lee DIALOGOS.txt y lo pone sobre el guion. Los movimientos quedan en guion.js; si una escena del texto esta mal, esa escena usa lo que dice guion.js.
import { NOMBRE } from './voces.js';
export const LARGO = 95;
const ID = Object.fromEntries(Object.entries(NOMBRE).map(([k, n]) => [n, k])), titulo = (id) => id == 'fin' ? 'FINAL DEL DISCO' : id == 'portada' ? 'PORTADA' : 'ANTES DEL ' + id;
/** devuelve la lista de problemas, con numero de renglon */
export function aplicar(GUION, txt) {
  const mal = [], esc = {}; let id = null, l = null; if (txt.includes('\uFFFD')) return ['El archivo no está guardado en UTF-8: en el Bloc de notas, Guardar como, Codificación UTF-8'];
  txt.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((r, i) => {
    const s = r.trim(), n = i + 1; if (!s || s[0] == '#') return; let m;
    if (m = s.match(/^=+\s*(\w+)/)) { id = m[1].toLowerCase(); l = null; if (!GUION[id]) { mal.push(`Renglón ${n}: no existe el nivel "${m[1]}"`); id = null; } return; }
    if (m = s.match(/^-+\s*escena\s+(\d+)/i)) { l = null; if (id) { if (GUION[id][m[1] - 1]) l = esc[id + ' ' + m[1]] = { id, e: GUION[id][m[1] - 1], num: m[1], n, r: [], roto: false }; else mal.push(`Renglón ${n}: el ${id} no tiene escena ${m[1]}`); } return; }
    if (!l) { mal.push(`Renglón ${n}: está fuera de una escena`); return; } m = s.match(/^(\+?)\s*([^:]+?)\s*:\s*(.*)$/); const q = m && ID[m[2].toUpperCase()];
    if (!q) { mal.push(`Renglón ${n}: tiene que empezar con un nombre de la lista y dos puntos`); l.roto = true; return; } if (m[3].length >= LARGO) mal.push(`Renglón ${n}: muy largo (${m[3].length} letras, máximo ${LARGO - 1})`);
    if (!m[1]) l.r.push([q, m[3], []]); else if (l.r.length) l.r.at(-1)[2].push([q, m[3]]); else { mal.push(`Renglón ${n}: el + va después de una línea común`); l.roto = true; }
  });
  for (const { id, e, num, n, r, roto } of Object.values(esc)) { const o = e.l.filter((x) => x[0]); if (r.length != o.length) mal.push(`Renglón ${n}: ${id}, escena ${num}, tiene ${r.length} líneas comunes y van ${o.length}. Para agregar, empezar con +. Para borrar, dejar vacío después de los dos puntos`); else if (!roto) o.forEach((x, i) => { [x[0], x[1]] = r[i]; x[2] ??= {}; x[3] = r[i][2]; }); }
  return mal;
}
export const escribir = (GUION, tit = {}) => `# DIÁLOGOS DE ANIMALDITOS: ERROR 404
#
# Cambiá lo que va después de los dos puntos, guardá y recargá el juego (npm run jugar).
#
#   Cambiar     BRIZ: el texto nuevo
#   Borrar      BRIZ:                 (dejá el nombre y los dos puntos, sin texto)
#   Agregar     + SEH: una línea más  (un + adelante, debajo de la línea que va antes)
#   Quién habla se cambia poniendo otro nombre de la lista.
#
# Hasta ${LARGO - 1} letras por línea. No borres los renglones con == ni con --.
# Los que empiezan con # son notas y no se ven en el juego.
# Si algo está mal, el juego avisa arriba qué renglón es y usa el texto viejo de esa escena.
#
# Nombres: ${Object.values(NOMBRE).join(', ')}
` + Object.entries(GUION).filter(([, E]) => E.some((e) => e.l.some((x) => x[0]))).sort(([a], [b]) => (a == 'fin') - (b == 'fin') || a - b).map(([id, E]) => `\n\n== ${id} == ${titulo(id)}${tit[id] ? ' ' + tit[id] : ''}\n` + E.map((e, i) => e.l.some((x) => x[0]) ? `\n-- escena ${i + 1}\n` + e.l.filter((x) => x[0]).map(([q, s, , mas]) => [`${NOMBRE[q]}: ${s}`, ...(mas ?? []).map(([a, b]) => `+ ${NOMBRE[a]}: ${b}`)].join('\n')).join('\n') + '\n' : '').join('')).join('');
