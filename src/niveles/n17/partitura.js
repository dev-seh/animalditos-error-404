// Nivel 17: pelea a tres rounds. Un caracter por pulso, un texto por compas de 4.
// H tonfazo alto (agacharse)  L barrida (saltar)  P panzazo (saltar)  S casquillazo (bola de humo)  R Ramirez tira talco de arriba (correrse)
export const BPM = 88;
export const FASES = [
  { id: 'r1', c: 7, control: 8, fin: 25, hp: 70, round: 1, nombre: 'LA PLAZA' }, { id: 'r2', c: 25, control: 26, fin: 43, hp: 95, round: 2, nombre: 'EL KIOSCO' },
  { id: 'respiro', c: 43, control: 99, fin: 48, nombre: 'UNA PITADA' }, { id: 'r3', c: 48, control: 48, fin: 55.5, hp: 38, round: 3, nombre: 'EL VIAJE' }];
const C = {
  9: 'H---', 10: '--H-', 11: 'L---', 12: '--S-', 13: 'S---', 14: 'P---', 15: 'H---', 16: 'R---', 17: 'H-L-', 18: '--S-', 19: 'S-H-', 20: 'P---', 21: 'L-H-', 22: 'R-S-', 23: 'H-L-', 24: 'P---',
  27: 'S-S-', 28: 'H-L-', 29: 'P---', 30: 'R-R-', 31: 'H-H-', 32: 'L-P-', 33: 'S-S-', 34: 'HH--', 35: 'P-L-', 36: 'R-H-', 37: 'S-S-', 38: 'L-L-', 39: 'P-P-', 40: 'HL--', 41: 'R-S-', 42: 'P---',
  49: 'H-L-', 50: 'S-P-', 51: 'HL--', 52: 'R-S-', 53: 'P-H-', 54: 'L-H-' };
export const ataques = () => { const A = []; for (const [c, s] of Object.entries(C)) [...s].forEach((x, i) => x != '-' && A.push({ k: c * 4 + i, tipo: x })); for (let i = 0; i < 12; i++) A.push({ k: 44 * 4 + i, tipo: 'nota', b: 'A' }); return A.sort((a, b) => a.k - b.k); };
