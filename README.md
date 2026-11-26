# Flag Crash Battle

Juego de navegador en el que diez banderas de países chocan dentro de un cuadrilátero
vertical hasta que solo queda una. Está pensado para emitirse en vídeos o directos en
formato vertical (9:16), como los de TikTok: se deja correr solo y quien lo presenta
lanza potenciadores con los botones para animar la partida.

> Proyecto independiente: no usa la API de TikTok ni tiene relación con esa empresa.

**Versión 4** (30 de octubre de 2025).

## Qué trae

- 102 banderas de países, dibujadas en SVG, con su galería y una barra para elegir
  hasta 10 por partida.
- Seis potenciadores (crecer, encoger, escudo, tornado, francotirador y cubito de
  hielo) que aparecen solos y que también se sacan con los botones.
- Reloj de la partida, velocidad que va en aumento y partidas que se encadenan solas.
- Fondo del cuadrilátero y efectos de sonido propios.

Novedades de la versión 4:

- El título flota dentro del cuadrilátero, sobre el fondo, y el reloj sale de la zona
  de juego: ahora va en un marcador abajo a la izquierda, a la altura de la botonera.
- Cuadrilátero más alto (el 95 % de la ventana; antes, el 90 % con un tope de 900 px)
  y botonera más baja (del 10 % al 8 % del cuadrilátero, con botones de 28 px).
- Los mensajes de la partida, en español: «¡GANA!», «¡obtuvo inmunidad!»,
  «¡alcanzó tamaño máximo!» y «queda fuera».
- El fondo y los sonidos van incluidos (menos el de crecer).

## Cómo se juega

- A la izquierda está la galería con 102 banderas. Al pulsar una, pasa a la barra de
  selección (caben 10); al pulsar un hueco de la barra, se quita. Las plazas que queden
  libres se completan al azar en cada partida.
- Las banderas, redondas, rebotan por el cuadrilátero. Cuando chocan dos de distinto
  tamaño, la más pequeña pierde un 10 % de su tamaño original; si llega a cero, queda
  fuera y un letrero lo anuncia en lo alto del cuadrilátero.
- El reloj de abajo a la izquierda marca el tiempo de la partida. La velocidad sube un
  15 % cada 7 segundos. Gana la última bandera en pie y, a los 5 segundos, empieza otra
  partida.
- Cada pocos segundos aparecen potenciadores en el cuadrilátero, y la bandera que los
  toca recibe su efecto. También se pueden sacar con los botones de abajo, que los
  colocan en un punto al azar:

| Botón                          | Qué hace                                                        |
| ------------------------------ | --------------------------------------------------------------- |
| Flechas hacia fuera (azul)     | Crecer: +30 % de tamaño, hasta el 210 %                         |
| Flechas hacia dentro (rojo)    | Encoger                                                         |
| Escudo (verde)                 | Inmunidad durante 6 segundos                                    |
| Tornado                        | Trampa que vaga 10 segundos, encoge y hace rebotar              |
| Mirilla                        | Francotirador: 5 segundos disparando rayos que desvían y encogen |
| Cubito de hielo                | Congela la bandera 8 segundos                                   |
| ●                              | Cambia las banderas y reinicia la partida                       |
| ▶▶                             | Acelera todas las banderas al momento                           |

Los dos últimos botones de la segunda fila todavía no tienen función.

## Cómo se arranca

No hay nada que instalar ni que compilar.

- Abre `index.html` en un navegador moderno (Chrome, Edge o Firefox), o
- sirve la carpeta con cualquier servidor estático, por ejemplo:

  ```bash
  python -m http.server 8000
  ```

  y abre <http://localhost:8000>.

Para emitirlo, basta con capturar la ventana del navegador con el programa de emisión
(por ejemplo, OBS Studio).

**Sonido.** Los navegadores no dejan sonar nada hasta el primer clic en la página, así
que conviene pulsar en ella (por ejemplo, para elegir una bandera) antes de emitir. El
sonido de crecer (`raise.wav`) no se incluye por ahora: sin él, ese momento va en
silencio y lo demás suena igual. La lista está en
[`assets/sounds/LEEME.md`](assets/sounds/LEEME.md).

## Cómo funciona

| Archivo                | Contenido                                                                 |
| ---------------------- | ------------------------------------------------------------------------- |
| `index.html`           | Maqueta: galería, selección, cuadrilátero con el título, botonera y reloj |
| `css/styles.css`       | Estilos: cuadrilátero 9:16 con borde dorado, botones y efectos            |
| `js/flags.js`          | Las 102 banderas, cada una dibujada como un SVG simplificado              |
| `js/game.js`           | El motor (`FlagGame`): física, colisiones, potenciadores y partidas        |
| `assets/img/fondo.png` | Fondo del cuadrilátero                                                    |
| `assets/sounds/`       | Efectos de sonido (WAV)                                                   |

- **Bucle.** `requestAnimationFrame` mueve cada bandera según su velocidad y resuelve
  los choques en 5 pasadas por fotograma, para que no se queden encajadas.
- **Choques.** Cajas alineadas con los ejes (AABB); se separan por el eje de menor
  solapamiento y rebotan con un ±0,5 % de azar para que las trayectorias no se repitan.
  Los cambios de tamaño se aplican al terminar las pasadas.
- **Temporizador.** Marca el tiempo en el reloj de fuera de la zona de juego
  (`#timer-container`) y, por intervalos, sube la velocidad y hace aparecer cada tipo de
  potenciador.
- **Sonido.** Cada efecto (menos el de victoria) se clona al sonar para que puedan
  solaparse; si falta un archivo o el navegador aún no deja sonar, el `.catch()` de
  `play()` lo calla y el juego sigue.
- **Efectos.** Todo es DOM y SVG animados con CSS: no hay canvas ni bibliotecas.

## Tecnologías

HTML5, CSS3 y JavaScript (ES6) sin dependencias ni paso de compilación; banderas e
iconos en SVG; sonido con `HTMLAudioElement`.

## Autor

**Karreflow** · <https://www.karreflow.pro> · <hugo@karreflow.com>

El código, el fondo y los sonidos son del autor. Todos los derechos reservados.
