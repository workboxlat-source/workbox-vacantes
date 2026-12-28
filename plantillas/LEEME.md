# Plantillas de las piezas de Workbox

- `laminas/*.dc.html`: láminas de 1080x1350. El diseño está entre `</helmet>` y `</x-dc>`.
- `generar_laminas.py`: crea láminas a partir de `laminas/Jornada2.dc.html` (ajustar la ruta `P`).
- `exportar_laminas.py`: exporta a PNG con Playwright (ajustar rutas `P`, `O`, `F` y el diccionario `m`).
- `reel.html`: Reel de 1080x1920 con texto animado; `seek(t)` dibuja el segundo `t`. Busca las fuentes en `f/`.
- `au.py` crea la música `a.wav`; `r.py all` crea los fotogramas en `fr/`. Después, ffmpeg:
  `ffmpeg -framerate 30 -i fr/%04d.jpg -i a.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 17 -c:a aac -b:a 160k -ar 48000 -movflags +faststart -shortest reel.mp4`

Estilo: fondo #F4F6F8 o #0B1F33, verde #17705A, menta #7FD1B9, gris #43566B. Newsreader 500 para titulares, Manrope para texto, WORKBOX en Poppins 700 con espaciado.

Piezas de enero de 2027:
- `sueldo.py`: carrusel "¿Cuánto quieres ganar?", imagen de Facebook y portada del Reel del CV. Usa las fuentes de `fuentes/` y exporta JPG a `../2027-01/`.
- `reel_cv.html` y `reel_cv.py`: Reel de 12 segundos "Tu CV en 10 segundos". `python3 reel_cv.py all CARPETA_TEMPORAL salida.mp4` crea fotogramas, música y video.
