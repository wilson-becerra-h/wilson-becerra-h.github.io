# wilson-becerra-h.github.io

Web personal de Wilson Alexis Becerra Herrera: psicometría (R) y ciencia de datos (Python).
Hecha con [Quarto](https://quarto.org) y publicada sola en GitHub Pages cada vez que hay un cambio en `main`.

---

## Guía rápida: cómo gestionar tu web

Tienes tres formas de hacerlo, de la más fácil a la más completa.

### 1. Pídeselo a Claude (lo más fácil)

Con las skills de la web, basta con decir:

- *"Claude, publica este script en mi web"* → crea el recurso, su gráfico, la novedad del banner y lo sube.
- *"Claude, añade una novedad: he presentado un póster en el congreso X"* → crea la novedad y la sube.
- *"Claude, escribe una entrada del blog sobre el omega de McDonald"* → borrador para que lo revises y, cuando digas, lo publica.
- *"Claude, revisa mi web"* → comprueba enlaces, textos pendientes y que todo se vea bien.

### 2. Desde la web de GitHub (sin instalar nada)

Sirve para **novedades y entradas del blog sin código**.

1. Entra en el repositorio → carpeta `novedades/` → **Add file → Create new file**.
2. Nombre: `2026-12-15-mi-novedad.qmd`.
3. Copia el contenido de `_plantillas/novedad.qmd`, rellénalo y pulsa **Commit changes**.
4. En 1-2 minutos aparece en la web y en el banner.

Para corregir un texto: abre el archivo, pulsa el lápiz ✏️, cambia lo que quieras y **Commit changes**.

### 3. En tu ordenador (para recursos con código R o Python)

1. Instala [Quarto](https://quarto.org/docs/get-started/), R con RStudio o Positron, y Python.
2. Clona el repositorio (o usa GitHub Desktop).
3. Crea el recurso a partir de `_plantillas/recurso.qmd`.
4. Ejecuta `quarto preview` para verlo y `quarto render` para guardar los resultados en `_freeze/`.
5. Sube los cambios (commit + push). La web se publica sola.

> Los recursos con código **se ejecutan en tu ordenador** (o los ejecuta Claude). GitHub solo reutiliza los resultados guardados en `_freeze/`, así no hace falta instalar R ni Python en GitHub.

---

## Reglas de contenido

- **Psicometría → R** (`psych`, `lavaan`, `mirt`, `ggplot2`).
- **Ciencia de datos → Python** (pandas, scikit-learn, matplotlib), como notebook `.ipynb` con botón "Abrir en Colab".
- Datos simulados o abiertos. Nunca datos de participantes ni materiales del máster sin permiso.

## Estructura

```
_quarto.yml          configuración: menú, pie, colores, buscador
index.qmd            portada (banner, novedades, recursos, blog, contacto)
sobre-mi.qmd         página "Sobre mí"
contacto.qmd         página de contacto
ciencia-datos/       subweb de ciencia de datos (muestra los recursos con la categoría "ciencia de datos")
novedades/           una novedad = un archivo AAAA-MM-DD-titulo.qmd (la última sale en el banner)
recursos/            una carpeta por recurso, con index.qmd (R) o index.ipynb (Python)
analisis-factorial/  libro «Análisis factorial 2027» (un archivo por página)
blog/posts/          una carpeta por entrada, con index.qmd
_plantillas/         plantillas de novedad, recurso y entrada
_freeze/             resultados guardados de R y Python (no se toca a mano)
assets/theme.scss    estilos (negro y dorado)
assets/site.html     JavaScript: banner, animaciones, progreso de lectura, volver arriba
assets/listing-*.ejs plantillas de tarjetas y listas
assets/img/          logo, favicon, imagen para redes y tus fotos
CLAUDE.md            normas que sigue Claude al trabajar en la web
```

## Imágenes

- Guárdalas en `assets/img/` (generales) o dentro de la carpeta del recurso o entrada.
- En un `.qmd`: `![Texto alternativo](assets/img/mi-imagen.jpg)`.
- **Tu foto**: súbela como `assets/img/foto.jpg` (cuadrada, mínimo 400×400 px) y pide a Claude que la coloque.
- **Tu CV**: súbelo como `assets/cv.pdf`.
- Fotos en JPG o WebP; gráficos en PNG o SVG; mejor por debajo de 500 KB.
- Para subirlas desde GitHub: abre la carpeta → **Add file → Upload files**.

## Que Google encuentre tu web

1. Entra en [Google Search Console](https://search.google.com/search-console) y añade `https://wilson-becerra-h.github.io`.
2. Verifica la propiedad (opción "Etiqueta HTML": pásale el código a Claude y lo añade).
3. En **Sitemaps**, envía `sitemap.xml`.
4. Google tarda de días a unas semanas en indexarla. Pon el enlace en tu LinkedIn y GitHub para acelerar.

## Configuración de GitHub Pages (una sola vez)

**Settings → Pages → Build and deployment → Source: GitHub Actions**.
