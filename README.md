# Flag Crash Battle

Juego de navegador en el que diez banderas de países chocan dentro de un cuadrilátero
vertical hasta que solo queda una. Está pensado para emitirse en vídeos o directos en
formato vertical (9:16), como los de TikTok: se deja correr solo y quien lo presenta
lanza potenciadores con los botones para animar la partida.

> Proyecto independiente: no usa la API de TikTok ni tiene relación con esa empresa.

## Cómo se juega

- A la izquierda está la galería con 102 banderas. Al pulsar una, pasa a la barra de
  selección (caben 10); al pulsar un hueco de la barra, se quita. Las plazas que queden
  libres se completan al azar en cada partida.
- Las banderas, redondas, rebotan por el cuadrilátero. Cuando chocan dos de distinto
  tamaño, la más pequeña pierde un 10 % de su tamaño original; si llega a cero, queda
  eliminada.
- La velocidad sube un 15 % cada 7 segundos. Gana la última bandera en pie y, a los
  5 segundos, empieza otra partida.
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

**Sonido.** Los efectos de sonido no se incluyen porque su licencia no está confirmada;
sin ellos el juego funciona igual, en silencio. En
[`assets/sounds/LEEME.md`](assets/sounds/LEEME.md) está la lista de archivos que espera.

## Cómo funciona

| Archivo                | Contenido                                                                 |
| ---------------------- | ------------------------------------------------------------------------- |
| `index.html`           | Maqueta: galería, barra de selección, cuadrilátero y botonera             |
| `css/styles.css`       | Estilos: cuadrilátero 9:16 con borde dorado, botones y efectos            |
| `js/flags.js`          | Las 102 banderas, cada una dibujada como un SVG simplificado              |
| `js/game.js`           | El motor (`FlagGame`): física, colisiones, potenciadores y partidas        |
| `assets/img/fondo.png` | Fondo del cuadrilátero (opcional, no incluido: sin él, el fondo es negro) |

- **Bucle.** `requestAnimationFrame` mueve cada bandera según su velocidad y resuelve
  los choques en 5 pasadas por fotograma, para que no se queden encajadas.
- **Choques.** Cajas alineadas con los ejes (AABB); se separan por el eje de menor
  solapamiento y rebotan con un ±0,5 % de azar para que las trayectorias no se repitan.
  Los cambios de tamaño se aplican al terminar las pasadas.
- **Temporizador.** Marca el tiempo de la partida y, por intervalos, sube la velocidad y
  hace aparecer cada tipo de potenciador.
- **Efectos.** Todo es DOM y SVG animados con CSS: no hay canvas ni bibliotecas.

## Tecnologías

HTML5, CSS3 y JavaScript (ES6) sin dependencias ni paso de compilación; banderas e
iconos en SVG; sonido con `HTMLAudioElement`.

## Autor

**Karreflow** · <https://www.karreflow.pro> · <hugo@karreflow.com>

Todos los derechos reservados.
