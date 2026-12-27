# Normas de esta web (para Claude)

Web personal de Wilson Alexis Becerra Herrera, hecha con Quarto y publicada en GitHub Pages con GitHub Actions.

## Lenguaje por tema
- **Psicometría** (TRI, AFE/AFC, fiabilidad, invarianza, SEM, baremos) → **R** (`psych`, `lavaan`, `mirt`, `ggplot2`).
- **Ciencia de datos** (limpieza, visualización, machine learning, automatización) → **Python** (pandas, NumPy, matplotlib, scikit-learn), como notebook `.ipynb` con botón "Abrir en Colab".
- Si Wilson pide otro lenguaje para un caso concreto, se usa el que pida.

## Dónde va cada cosa
- Novedad → `novedades/AAAA-MM-DD-titulo-corto.qmd` (plantilla `_plantillas/novedad.qmd`). La más reciente sale sola en el banner.
- Recurso → `recursos/nombre-corto/index.qmd` (R) o `index.ipynb` (Python), con `lenguaje:`, `categories:` e `image: thumbnail.png` generado desde el propio código (plantilla `_plantillas/recurso.qmd`).
- Recurso de ciencia de datos → misma carpeta `recursos/`, y además `ciencia de datos` en `categories:`, `body-classes: wb-datos` e `include-before-body: ../../assets/datos-nav.html`. Así sale solo en la subweb `ciencia-datos/` (acento salvia) y no en la página de psicometría.
- Libro de análisis factorial → `analisis-factorial/`, un `.qmd` por página e índice lateral en `_quarto.yml` (`sidebar`). De momento cada página lleva solo el título y el aviso `_lanzamiento.qmd`; al publicar un capítulo, se cambia el aviso por el contenido. No presentarlo como material oficial de ninguna asignatura.
- Entrada del blog → `blog/posts/titulo-corto/index.qmd` (plantilla `_plantillas/entrada.qmd`).
- Laboratorio en HTML propio (sin el menú de Quarto) → justo antes de `</body>`, `<script src="/assets/js/volver.js"></script>`: pone los botones «Regresar» y «Página principal».
- Imágenes generales → `assets/img/`. Foto → `assets/img/foto.jpg`. CV → `assets/cv.pdf`.

## Estilo
- Español de España, tono claro y cercano. Referencias en APA 7.
- Gráficos con la paleta de la web: fondo `#0F0F11`, dorado `#E3B95F`, marfil `#E8E2D4`, salvia `#8FB8A8`.
- Nada de datos personales de participantes ni materiales del máster sin permiso. Datos simulados o abiertos.

## Publicar
1. `quarto render` en local (con `LANG=C.UTF-8` para que R escriba bien tildes y símbolos) (guarda los resultados de R/Python en `_freeze/`, que se sube al repositorio).
2. Commit y push a `main`. La Action `Publicar web` construye y despliega.
3. Comprobar https://wilson-becerra-h.github.io tras 1-2 minutos.
