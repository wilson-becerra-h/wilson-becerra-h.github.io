ojos = c("Marrones", "Azules", "Avellana", "Verdes")
pelo = c("Negro", "Castaño", "Pelirrojo", "Rubio")
n = HairEyeColor[, , 1] + HairEyeColor[, , 2]
n = t(n[c("Black", "Brown", "Red", "Blond"), c("Brown", "Blue", "Hazel", "Green")])
filas = rowSums(n) / sum(n)
abajo = rev(cumsum(rev(filas))) - filas
d = do.call(rbind, lapply(1:4, function(i) {
  p = n[i, ] / sum(n[i, ])
  data.frame(ojo = i, pelo = pelo, x1 = cumsum(p) - p, x2 = cumsum(p), y1 = abajo[i], y2 = abajo[i] + filas[i], p = p) }))
ggplot(d) + geom_rect(aes(xmin = x1 + .004, xmax = x2 - .004, ymin = y1 + .008, ymax = y2 - .008, alpha = pelo), fill = POS) +
  geom_text(aes((x1 + x2) / 2, (y1 + y2) / 2, label = ifelse(p > .07, paste0(round(100 * p), " %"), "")), size = 4, family = LETRA) +
  annotate("text", x = -0.02, y = abajo + filas / 2, label = ojos, hjust = 1, size = 4.2, family = LETRA, fontface = "bold") +
  annotate("text", x = c(.14, .5, .74, .9), y = 1.035, label = pelo, size = 3.9, family = LETRA, colour = GRIS) +
  scale_alpha_manual(values = c("Negro" = .2, "Castaño" = .38, "Pelirrojo" = .55, "Rubio" = .75)) +
  coord_cartesian(xlim = c(-0.27, 1), ylim = c(0, 1.05)) + theme_void(base_family = LETRA) + theme(legend.position = "none")
