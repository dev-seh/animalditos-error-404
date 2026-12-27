# ANIMALDITOS: ERROR 404

El disco entero hecho juego: 19 temas, 19 niveles. Corre en el navegador (compu, joystick o celular).

## Jugar

```
npm install        (solo la primera vez)
npm run jugar      abre http://127.0.0.1:5180
npm run celu       lo mismo, visible desde el telefono en la misma red wifi
```

Moverse: WASD, flechas o stick. Botón A: J o Z. Botón B: K o X. Cambiar entre Seh y Briz: L o C (X en el joystick, botón verde en el celu). Pausa: Escape.

## De a dos

"Jugar de a dos" en el inicio, en la misma pantalla. Jugador 1: WASD, F (A) y G (B). Jugador 2: flechas, K (A) y L (B), o 1 y 2 del teclado numérico. Con un joystick lo usa el 2; con dos, uno cada uno. C (o X): se cambian los personajes. Vida, humo y puntos son compartidos; los récords se guardan aparte.

- **01, 03, 06, 08, 12, 14, 15 y 17:** dos cuerpos, cada uno el suyo. En el 08 el que tiene el porro lo pasa con B.
- **05:** los dos manejan la misma paloma y los dos disparan.
- **El resto:** Seh toca las A, Briz las B, y las dobles van juntos. Cualquiera de los dos mueve.

La parte común está en `src/nucleo/dos.js`: las reglas hablan de `this.j` y `como(i, f)` las corre en el lugar del jugador `i`.

## Seh y Briz

Se cambia en cualquier momento en 01, 03, 04, 05, 06, 08, 09, 10, 12, 14, 15 y 17. En el 08 cambiar es pasar el porro.

| | Seh | Briz |
|---|---|---|
| A, en ritmo | jab, cruzado, patada y gancho que levanta | revés, patadón, codazo giratorio y molinete para los dos lados |
| B | bola grande de humo que va lejos | nube que queda, lastima en cada pulso y frena |
| A + B (en el celu, el botón amarillo), con 40 de humo | **BAJÓN:** le da una seca en el aire, cae en el pulso y larga todo el humo: tumba a los de alrededor y queda una nube que lastima | **ARREBATO:** cuatro bocanadas en la cara, de un enemigo a otro; la última es una humareda para todos los de adelante |
| A + B, con 100 de humo | DOBLE SEDA | DOBLE SEDA |
| 03 | pisotón alrededor | barrida para adelante, llega a los helicópteros |
| 05 | abanico de cartas, nube que dura | encomienda que atraviesa, nube más grande y corta |
| 06 | B es el giro con la virulana | B es la nube |

En 09, 10 y 14 no hay pelea: cambia quién va adelante. En 02, 07, 11, 13, 16, 18 y 19 juegan los dos a la vez y no hay botón.

## Pelear en ritmo

Vale para 01, 03, 04, 06, 08, 12, 15 y 17. Los puntos arriba de la cabeza son el combo: naranja los golpes que ya entraron. El ritmo lo marca un indicador que se elige en Opciones, "Indicador de ritmo" (`INDICADORES` y `luces` en `src/motor/combate.js`): **Faso** (se quema en un pulso; verde al llegar a la boquilla), **Pista** (los pulsos entran en un aro) y **Carga** (el punto se llena hasta el borde). En los tres, verde = pegá, y a mitad de camino también vale: es la corchea.

- **En ritmo** el golpe es más fuerte y encadena con el siguiente, hasta el remate.
- **En negras o en corcheas:** los cuatro golpes se pueden hacer en cuatro negras, en cuatro corcheas o mezclando. Pegados hacen el 75 % del daño (`LIVIANO`), salvo el remate.
- **Fuera de ritmo** pega igual, pero flojo, y el combo vuelve a empezar. Apretar sin parar tampoco encadena: después de errar hace falta un respiro (`RESPIRO`).
- Los golpes, el especial y sus números están en `src/nucleo/golpes.js`; las poses, en `src/motor/combate.js`.

El 01 (`src/nucleo/suelta.js`) suma ovejas y lobos con reglas propias:

- **Oveja y carnero:** la lana frena los golpes comunes. La bola grande, la nube o una contra los esquila.
- **Lobo:** se agazapa y salta. En el estribillo se esconde atrás de la oveja y atacan juntos.
- **Contra:** el malo amaga (signo rojo) y cuando se tira aparece el botón A: pegarle ahí lo corta y duele más. También se puede esquivar corriéndose.
- **Aire:** pegar fuera de ritmo gasta (barra arriba de la cabeza); en ritmo, no. Si se vacía, un segundo de tos. Seh y Briz tienen pulmones separados.

## En el celu y rendimiento

- **Pantalla completa:** botón arriba a la derecha en el inicio y en la pausa. En Android además acuesta la pantalla. En iPhone no aparece si el navegador no lo permite. Salir de pantalla completa pausa el juego.
- El celu arranca en 720 líneas y con texturas más chicas (`topeTexturas` en `src/main.js`); si no llega, baja solo a 540.
- Un papel nuevo se crea siempre con `plane` o `card` de `src/motor/lib.js`: llevan `forceSinglePass`, sin eso three dibuja todo dos veces.

## Cuándo tocar


- **Botón con aro:** el aro, del color del botón, se cierra y llega al blanco justo cuando hay que tocar. Ahí se pone verde y el botón crece. Si se pone rojo, ya te pasaste. La nota que sigue se ve entera; las otras, tenues.
- **Puntos arriba de la cabeza (peleas):** el indicador elegido se pone verde cuando hay que pegar, en el pulso y en la corchea del medio.
- **Aro del piso (solo 05 y 14):** es el pulso. Tocá cuando el de afuera llega al de adentro y se pone verde.
- **Aro rojo que se cierra:** no se toca, se esquiva.
- **Márgenes:** PERFECTO hasta 65 ms para cada lado. BIEN hasta 150 ms en las notas y 130 ms al pegar libre (80 ms en la corchea). El modo tranqui los agranda un 40 % (35 % en el 17).
- **Apretar temprano** (hasta 100 ms antes del margen) corta la racha pero no quema la nota. La segunda vez en la misma nota, sí.
- **Si todo sale antes o tarde:** Opciones, "Calibrar tocando". Conviene repetirlo al cambiar de auriculares.

Los márgenes están en `src/nucleo/ritmo.js` (`VENTANA`), el juicio de las notas en `src/nucleo/compas.js` y el dibujo en `boton`, `aro`, `peligro` y `pulsoPiso` de `src/motor/vista.js`.

## Dónde está cada cosa

| Qué | Archivo |
|---|---|
| **Diálogos** | `DIALOGOS.txt` (las instrucciones están arriba; manda sobre los textos de `guion.js`) |
| Frases de la letra en pantalla y su segundo exacto | `data/niveles/frases.json` (`n` = nombre de la parte en `SEC`, `t` = segundo de cada palabra); lo muestra `src/nucleo/frases.js` |
| Lo que revolea Ramírez y los escudos del 04 | `src/niveles/n04/reglas.js` (`BIEN`, `MAL`, `ESCUDO` y `escudos` en `SEC`) |
| Movimientos y escenas entre temas | `src/cine/guion.js` |
| Escena final de cada nivel | `src/cine/finales.js` (el formato está explicado en `src/motor/final.js`) |
| Cuándo corta el nivel y empieza el final | `src/nucleo/final.js` |
| Créditos y links para escuchar | `src/cine/creditos.js` (los links vacíos no se muestran) |
| Combos y ataques especiales | `src/nucleo/golpes.js` (números), `src/nucleo/pelea.js` (reglas), `src/motor/combate.js` (poses) |
| Lo propio del 01: aire, contra, esquive | `src/nucleo/suelta.js` |
| Orden, títulos y sonidos de los niveles | `src/niveles/indice.js` |
| Reglas y dificultad de un nivel | `src/niveles/nXX/reglas.js` (`SEC` son las partes, y cada una es un punto de retorno) |
| Minijuegos del 02: orden, compases y patrones | `src/niveles/n02/reglas.js` (`PLAN` y `JUEGOS`) |
| Dibujo de un nivel | `src/niveles/nXX/vista.js` |
| Personajes, objetos, fondos | `src/motor/elenco.js`, `utileria.js`, `fondos.js` |
| Tempo y arranque de cada tema | `data/niveles/grillas.json` |
| Audio (voz y banda separadas) | `audio/` |

## El final de cada nivel

Al cargar el tema se mide hasta dónde se escucha de verdad (sin el silencio del archivo). El nivel se juega hasta el último compás que deja 6 segundos o más de música, y ahí empieza la escena final: sale de donde quedó la jugada, muestra el puntaje y termina con el tema para que entre la cinemática siguiente. Los momentos de cada escena van de 0 a 1 y caen siempre en un pulso, así que si cambia la mezcla se acomodan solos. En el 17 el final espera al nocaut. A, Enter o Saltar lo adelantan.

Las reglas no saben nada de gráficos ni de audio: por eso se pueden probar con un jugador simulado.

## Pruebas

```
npm test                              reglas de los 19 niveles con el jugador simulado
node tests/bots.mjs 01,06             cuánto se gana según el error de tiempo
node tests/fotos.mjs 01:20,60 c05:7   fotos de niveles y de cinemáticas (c), en .cache/fotos
node tests/fotos.mjs f05:0,3,6         fotos del final de un nivel (f05b con Briz, f05c de a dos)
node tests/pulso.mjs 02:12 01:16       una nota de cada nivel vista a -2, -1, -0,5 y 0 pulsos y 100 ms tarde
node tests/flujo.mjs calibrar         calibra tocando 80 ms tarde y revisa que lo mida
node tests/flujo.mjs menu|celu|disco  recorre el juego de verdad en Chrome
node tests/golpes.mjs 0 17             hoja con cada golpe de Seh (0) o Briz (1) en un nivel
node tests/rendimiento.mjs 01,17      cuánto cuesta un cuadro como en un celu
node tests/igual.mjs guardar|comparar  que una optimización no cambie la imagen
node tests/flujo.mjs final 12         juega el último tramo de un nivel en tiempo real
```

## Si cambia la mezcla de un tema

`tools/separar.py N`, borrar `audio/NN-*.mp3` y correr `tools/exportar.py N`. Si cambió el tempo o el comienzo, corregir `grillas.json`.
Los WAV originales solo se leen.
