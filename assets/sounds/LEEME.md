# Sonidos

Aquí están los efectos de sonido del juego, que son del autor, como el resto del proyecto.

| Archivo           | Cuándo suena                        | Peso         |
| ----------------- | ----------------------------------- | ------------ |
| `wins.wav`        | Victoria (queda una sola bandera)   | 1,8 MB       |
| `colision.wav`    | Choque entre dos banderas           | 113 KB       |
| `decrease.wav`    | Una bandera encoge o recibe un rayo | 113 KB       |
| `eliminated.wav`  | Una bandera queda fuera             | 225 KB       |
| `protection.wav`  | Una bandera coge el escudo          | 428 KB       |
| `raise.wav`       | Una bandera crece                   | No incluido  |

`raise.wav` no se incluye por ahora. Sin él, el juego funciona igual y ese momento va en
silencio; si se deja un `raise.wav` en esta carpeta, el juego lo usa (el `.gitignore`
evita que se suba por descuido).
