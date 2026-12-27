// Series de golpes y ataques especiales de Seh y Briz. Aca se tocan daño, alcance y orden; las poses estan en src/motor/combate.js.
// La serie se puede hacer en negras, en corcheas o mezclada: vale lo mismo, pero pegado el golpe es mas liviano (LIVIANO) salvo el remate.
// Cada golpe a tiempo pasa al siguiente de la serie; el ultimo (fin) es el remate. Fuera de ritmo entra igual, pero la serie vuelve a empezar.
// d: daño. emp: cuanto empuja. todos: a todos los de adelante. dos: tambien a los de atras. alza: los levanta. salpica: daño a los de al lado. al y alto: alcance propio
export const GOLPES = [
  [{ k: 'jab', d: 1, emp: 2.5 }, { k: 'cruzado', d: 1.05, emp: 3 }, { k: 'patada', d: 1.15, emp: 5 }, { k: 'gancho', d: 1.7, emp: 7, alza: 1.6, salpica: 2, fin: 1 }],
  [{ k: 'reves', d: .75, emp: 4, todos: 1 }, { k: 'patadon', d: .8, emp: 5, todos: 1 }, { k: 'codazo', d: .95, emp: 4, todos: 1 }, { k: 'molinete', d: 1.3, emp: 7, alza: .8, todos: 1, dos: 1, fin: 1 }]];
/** pulsos que aguanta la serie sin pegar: alcanza para caminar hasta el siguiente */
export const AGUANTA = 2.4;
/** apretar mas seguido que esto (en pulsos) es machacar: entra, pero no encadena */
export const APURO = .3;
/** despues de un golpe fuera de ritmo hay que esperar esto para volver a encadenar: el que machaca no engancha nunca, el que se equivoco pierde uno solo */
export const RESPIRO = .42;
/** golpes a menos de PEGADO pulsos del anterior: se hacen mas rapido (VELOZ) y pegan LIVIANO de lo normal */
export const PEGADO = .75, LIVIANO = .75, VELOZ = 1.35;
/** humo que gasta el especial (A + B). Con el humo lleno, A + B es la DOBLE SEDA */
export const COSTO = 40;
/** Los especiales son de faso. bajon (Seh): seca en el aire, cae en el pulso y larga todo contra el piso; r y ry, hasta donde llega; nube, lo que queda flotando (d por pulso, cuantos pulsos).
 *  arrebato (Briz): cuatro bocanadas en la cara, una por medio pulso, de un malo a otro; la ultima es una humareda que agarra a todos los de adelante (ancho). Al que le echan humo queda lento `marea` pulsos */
export const ESPECIAL = [{ k: 'bajon', nombre: 'BAJÓN', d: 4.2, r: 3.6, ry: 1.7, nube: { d: .5, pulsos: 3 }, marea: 4 }, { k: 'arrebato', nombre: 'ARREBATO', marea: 4, ancho: 4.2, golpes: [...[0, 1, 2].map(() => ({ k: 'bocanada', d: 2.2, emp: 3 })), { k: 'humareda', d: 3.8, otros: 2, emp: 8, alza: 1.4, fin: 1 }] }];
/** el medio pulso que sigue */
export const medioQueSigue = (g, t) => g.t((Math.floor(g.k(t) * 2 + .4) + 1) / 2);
/** el pulso en que cae el bajon */
export const caida = (g, t) => g.t(Math.ceil(g.k(t) + .7));
