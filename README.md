# wilson-becerra-h.github.io

Web personal de Wilson Alexis Becerra Herrera: psicometría y ciencia de datos con R y Python.
Hecha con [Quarto](https://quarto.org) y publicada en GitHub Pages.

## Estructura

```
_quarto.yml          configuración: menú, pie, colores, buscador
index.qmd            portada (banner, novedades, recursos, blog, contacto)
sobre-mi.qmd         página "Sobre mí"
contacto.qmd         página de contacto
novedades/           una novedad = un archivo AAAA-MM-DD-titulo.qmd (aparece sola en el banner)
recursos/            una carpeta por recurso, con index.qmd (R) o index.ipynb (Python)
blog/posts/          una carpeta por entrada, con index.qmd
assets/theme.scss    estilos (negro y dorado)
assets/site.html     JavaScript: banner, animaciones, progreso de lectura, volver arriba
assets/listing-*.ejs plantillas de las tarjetas y listas
assets/img/          logo, favicon, imagen para redes y tus fotos
_plantillas/         plantillas para crear novedades, recursos y entradas
```

## Publicar algo nuevo

1. Copia la plantilla de `_plantillas/` a su carpeta y rellénala.
2. En tu ordenador: `quarto preview` para verlo (y `quarto render` si tiene código de R o Python, para guardar los resultados en `_freeze/`).
3. Sube los cambios a `main`. La GitHub Action construye y publica la web sola.

## Imágenes

- Guarda las imágenes en `assets/img/` (generales) o dentro de la carpeta del recurso o entrada.
- En un `.qmd` se insertan así: `![Texto alternativo](assets/img/mi-imagen.jpg)`.
- Tu foto: guárdala como `assets/img/foto.jpg` y sigue la nota que hay en `sobre-mi.qmd`.
- Tu CV: guárdalo como `assets/cv.pdf`.
- Usa JPG o WebP para fotos y PNG o SVG para gráficos. Mejor por debajo de 500 KB.
- Desde la web de GitHub también puedes subirlas: abre la carpeta → **Add file → Upload files**.

## Configuración de GitHub Pages (una sola vez)

En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
