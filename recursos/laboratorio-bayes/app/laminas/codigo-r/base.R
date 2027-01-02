library(ggplot2)
library(patchwork)
PRE = "#D9730D"; DAT = "#C2256B"; POS = "#1668C7"   # previa, datos, posterior
INK = "#10222E"; GRIS = "#526773"; LINEA = "#D9E2E7"; AGUA = "#D3EEF9"; ORO = "#FFCF33"
LETRA = if ("Atkinson Hyperlegible" %in% systemfonts::registry_fonts()$family) "Atkinson Hyperlegible" else "sans"
theme_set(theme_minimal(base_size = 13, base_family = LETRA) + theme(
  text = element_text(colour = INK), axis.text = element_text(colour = GRIS, size = 11.5),
  axis.title = element_text(colour = GRIS, size = 12), strip.text = element_text(face = "bold", size = 12.5, hjust = 0, colour = INK),
  panel.grid.minor = element_blank(), panel.grid.major = element_line(colour = LINEA, linewidth = 0.3),
  legend.position = "none", plot.margin = margin(6, 8, 4, 4), plot.title = element_text(face = "bold", size = 13, colour = INK)))
sin_y = theme(axis.text.y = element_blank(), axis.title.y = element_blank(), panel.grid.major.y = element_blank())
# número en un círculo, para explicar la figura por partes
paso = function(x, y, n) list(annotate("point", x = x, y = y, size = 7.5, colour = INK),
  annotate("text", x = x, y = y, label = n, colour = "#FFFFFE", fontface = "bold", size = 4.4, family = LETRA))
pasos = function(d) list(geom_point(data = d, aes(x, y), size = 7.5, colour = INK, inherit.aes = FALSE),
  geom_text(data = d, aes(x, y, label = n), colour = "#FFFFFE", fontface = "bold", size = 4.4, family = LETRA, inherit.aes = FALSE))
etq = function(x, y, t, ...) annotate("text", x = x, y = y, label = t, size = 4.3, lineheight = 0.95, family = LETRA, ...)
hdi = function(m, masa = 0.95) { m = sort(m); k = ceiling(masa * length(m)); i = which.min(m[k:length(m)] - m[1:(length(m) - k + 1)]); c(m[i], m[i + k - 1]) }
