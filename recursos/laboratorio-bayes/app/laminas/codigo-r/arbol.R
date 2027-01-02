cajas = data.frame(x = c(5, 2.4, 7.6, 1.1, 3.7, 6.3, 8.9), y = c(3, 2, 2, 1, 1, 1, 1),
  t = c("1000\npersonas", "1\nenferma", "999\nsanas", "1\npositivo", "0\nnegativo", "50\npositivos", "949\nnegativos"),
  tipo = c("n", "n", "n", "a", "n", "b", "n"))
ramas = data.frame(x = c(5, 5, 2.4, 2.4, 7.6, 7.6), y = c(3, 3, 2, 2, 2, 2), xe = cajas$x[-1], ye = cajas$y[-1],
  g = c(1, 6, 1, 1, 1.5, 6), t = c("0.1 %", "99.9 %", "99 %", "1 %", "5 %", "95 %"))
ggplot() + geom_segment(data = ramas, aes(x, y, xend = xe, yend = ye, linewidth = g), colour = LINEA) +
  geom_label(data = ramas, aes((x + xe) / 2, (y + ye) / 2, label = t), size = 3.9, label.size = 0, fill = "#FFFFFF", colour = GRIS, family = LETRA) +
  geom_tile(data = cajas, aes(x, y, fill = tipo), width = 2.25, height = 0.46) +
  geom_text(data = cajas, aes(x, y, label = t), size = 4.1, lineheight = 0.9, family = LETRA, fontface = "bold") +
  annotate("text", x = 5, y = 0.5, label = "De los 51 positivos, solo 1 está enferma: 2 %", size = 4.5, family = LETRA, fontface = "bold") +
  scale_fill_manual(values = c(a = ORO, b = "#F0B58A", n = AGUA)) + scale_linewidth_identity() +
  coord_cartesian(xlim = c(0, 10), ylim = c(0.4, 3.25)) + theme_void() + theme(legend.position = "none")
