d = expand.grid(x = c("No", "Sí"), t = c("Sin terapia", "Con terapia"), k = c("Solo suman", "Se ayudan", "Se estorban"))
d$y = c(40, 50, 48, 58,  40, 48, 46, 72,  40, 58, 58, 52)
ggplot(d, aes(x, y, group = t, colour = t)) + geom_line(linewidth = 1.3) + geom_point(size = 3.6) + facet_wrap(~k) + scale_colour_manual(values = c(PRE, POS)) +
  geom_text(data = d[d$k == "Solo suman" & d$x == "No", ], aes(label = t), hjust = 0, nudge_y = c(-3.5, 15), nudge_x = -.15, size = 4, family = LETRA, fontface = "bold") +
  labs(x = "¿Toma el fármaco?", y = "Mejora") + coord_cartesian(ylim = c(34, 75))
