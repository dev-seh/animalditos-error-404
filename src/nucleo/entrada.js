// Acciones: mover {x,y}, A, B, C (cambiar de personaje), pausa. Teclado por posicion fisica, joystick y tactil van a las mismas acciones.
export const ZONA = .22;
export const radial = (x, y, d = ZONA) => { const m = Math.hypot(x, y); if (m <= d) return { x: 0, y: 0 }; const k = Math.min(1, (m - d) / (1 - d)) / m; return { x: x * k, y: y * k }; };
export const TECLAS = { KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der', KeyW: 'arr', ArrowUp: 'arr', KeyS: 'aba', ArrowDown: 'aba', KeyJ: 'A', KeyZ: 'A', KeyK: 'B', KeyX: 'B', KeyL: 'C', KeyC: 'C', Escape: 'pausa', KeyP: 'pausa', Enter: 'ok', Space: 'ok' };
/** de a dos en un teclado: el 1 a la izquierda, el 2 a la derecha */
export const TECLAS2 = { KeyA: ['izq', 0], KeyD: ['der', 0], KeyW: ['arr', 0], KeyS: ['aba', 0], KeyF: ['A', 0], KeyG: ['B', 0], ArrowLeft: ['izq', 1], ArrowRight: ['der', 1], ArrowUp: ['arr', 1], ArrowDown: ['aba', 1], KeyK: ['A', 1], KeyL: ['B', 1], Numpad1: ['A', 1], Numpad2: ['B', 1], KeyC: ['C', 0], Escape: ['pausa', 0], KeyP: ['pausa', 0], Enter: ['ok', 0], Space: ['ok', 0] };
export class Entrada {
  constructor(el) { this.on = {}; this.tec = new Set(); this.pad = {}; this.dos = false; this.ejes = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.toque = { x: 0, y: 0 }; this.ejePad = { x: 0, y: 0 }; this.disp = 'teclado'; this.alPulsar = this.alSoltar = () => {}; this.alCambiar = () => {};
    addEventListener('keydown', (e) => { const [a, i] = this._t(e.code); if (!a) return; if (!(e.target instanceof HTMLElement && e.target.closest('button,input,select')) || !['ok'].includes(a)) { if (e.target?.tagName != 'INPUT') e.preventDefault(); } if (e.repeat) return; this._d('teclado'); this.tec.add(e.code); this._p(a, e.timeStamp, i); });
    addEventListener('keyup', (e) => { const [a, i] = this._t(e.code); if (!a) return; this.tec.delete(e.code); if (![...this.tec].some((c) => { const q = this._t(c); return q[0] == a && q[1] == i; })) this._s(a, e.timeStamp, i); });
    addEventListener('blur', () => { this.soltarTodo(); this.alPulsar('perdioFoco', performance.now()); });
    if (el) this.tactil(el); }
  _d(d) { if (this.disp != d) { this.disp = d; this.alCambiar(d); } }
  _t(c) { return this.dos ? TECLAS2[c] ?? [] : [TECLAS[c], 0]; }
  /** i = jugador (0 o 1) */
  _p(a, t, i = 0) { if (this.on[a + i]) return; this.on[a + i] = true; this.alPulsar(a, t, i); }
  _s(a, t, i = 0) { if (!this.on[a + i]) return; this.on[a + i] = false; this.alSoltar(a, t, i); }
  deADos(v) { if (this.dos != v) { this.soltarTodo(); this.dos = v; this.pad = {}; } }
  soltarTodo() { this.tec.clear(); this.toque = { x: 0, y: 0 }; for (const a of Object.keys(this.on)) this._s(a.slice(0, -1), performance.now(), +a.at(-1)); }
  tactil(el) { const st = el.querySelector('.stick'), bo = st.querySelector('i'); let id = null;
    const mv = (e) => { const r = st.getBoundingClientRect(), q = r.width / 2; let x = (e.clientX - r.left - q) / q, y = (e.clientY - r.top - q) / q; const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m; this.toque = { x, y: -y }; bo.style.transform = `translate(${x * 60}%,${y * 60}%)`; };
    const fin = (e) => { if (e.pointerId != id) return; id = null; this.toque = { x: 0, y: 0 }; bo.style.transform = ''; };
    st.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; st.setPointerCapture(id); this._d('tactil'); mv(e); }); st.addEventListener('pointermove', (e) => e.pointerId == id && mv(e)); st.addEventListener('pointerup', fin); st.addEventListener('pointercancel', fin);
    for (const b of el.querySelectorAll('[data-a]')) { b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this._d('tactil'); this._p(b.dataset.a, e.timeStamp); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, (e) => this._s(b.dataset.a, e.timeStamp)); } }
  /** una vez por cuadro. De a dos: con un solo joystick lo usa el 2; con dos, uno cada uno */
  leerPad() { const todos = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected).slice(0, this.dos ? 2 : 1), now = performance.now(); this.ejes = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.ejePad = { x: 0, y: 0 };
    todos.forEach((g, n) => { const i = this.dos ? todos.length > 1 ? n : 1 : 0, b = (q) => !!g.buttons[q]?.pressed, pa = this.pad[g.index] ??= {}; let e = radial(g.axes[0] ?? 0, -(g.axes[1] ?? 0)); if (b(12) || b(13) || b(14) || b(15)) e = { x: b(15) - b(14), y: b(12) - b(13) }; this.ejes[i] = e; if (e.x || e.y) { this.ejePad = e; this._d('pad'); }
      for (const [a, q] of [['A', 0], ['B', 1], ['C', 2], ['pausa', 9]]) { if (b(q) && !pa[a]) { this._d('pad'); this._p(a, now - g.timestamp >= 0 && now - g.timestamp < 30 ? g.timestamp : now, i); pa[a] = i + 1; } if (!b(q) && pa[a]) { this._s(a, now, pa[a] - 1); pa[a] = 0; } } }); }
  _m(i) { const h = (a) => this.on[a + i] ? 1 : 0, t = i ? { x: 0, y: 0 } : this.toque, x = h('der') - h('izq') + this.ejes[i].x + t.x, y = h('arr') - h('aba') + this.ejes[i].y + t.y, m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y }; }
  mover() { const m = this._m(0); if (this.dos) m.dos = this._m(1); return m; }
}
