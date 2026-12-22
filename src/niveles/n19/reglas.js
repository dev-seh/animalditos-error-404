// 19 El tiempo pasa: epilogo sin derrota. Caminar, y A en el pulso cuando un recuerdo pasa por el aro. Los creditos van pasando.
import { Compas } from '../../nucleo/compas.js'; import { patron, clamp, azar } from '../../nucleo/juego.js';
export const SEC = [{ c: 0, nombre: 'PASE LO QUE PASE' }, { c: 18, nombre: 'LA CIUDAD' }, { c: 36, nombre: 'UNO ES LO QUE DA' }, { c: 54, nombre: 'LAS COSAS PESAN MENOS' }, { c: 72, nombre: 'EL ROLLO DE SIEMPRE' }, { c: 90, nombre: 'EL TIEMPO PASA' }];
export class Paseo extends Compas {
  partitura() { return patron([[4, 90, '--A-|----|A---|----'], [90, 106, 'A---|----']]).map(({ k }, i) => ({ k, b: 'x', antes: 5, i, f: azar(k), alto: azar(k * 2.2) })); }
  armar() { this.sinCastigo = true; this.usaHumo = false; this.j = { x: -2, v: 0 }; this.fotos = this.fotos ?? 0; this.saltoT = -9; } costo() { return 0; } danar() { return false; }
  mover(dt, mov) { const j = this.j; j.v += (mov.x * 3 - j.v) * (1 - Math.exp(-dt * 8)); j.x = clamp(j.x + j.v * dt, -5, 3); } alAcertar() { this.fotos++; } libre() { this.saltoT = this.t; } rango() { return 'S'; }
}
export const crear = (g, o) => new Paseo(g, SEC, o);
export const ayuda = (s, n) => s.t < s.tc(6) ? `Caminá tranqui. ${n.A} cuando pasa un recuerdo` : '';
