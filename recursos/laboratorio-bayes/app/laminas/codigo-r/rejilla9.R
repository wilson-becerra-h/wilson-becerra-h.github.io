t = seq(0.001, 0.999, 0.002)
previas = list("Previa vaga" = c(1.5, 1.5), "Previa firme" = c(30, 30))
datos = list("3 de 4 caras" = c(3, 4), "30 de 40" = c(30, 40), "300 de 400" = c(300, 400))
d = NULL
for (p in names(previas)) for (k in names(datos)) {
  a = previas[[p]]; z = datos[[k]]
  curvas = list(previa = dbeta(t, a[1], a[2]), datos = dbeta(t, z[1] + 1, z[2] - z[1] + 1), posterior = dbeta(t, a[1] + z[1], a[2] + z[2] - z[1]))
  for (q in names(curvas)) d = rbind(d, data.frame(p = p, k = k, q = q, t = t, y = curvas[[q]] / max(curvas[[q]])))
}
d$k = factor(d$k, levels = names(datos)); d$p = factor(d$p, levels = names(previas))
ggplot(d, aes(t, y, colour = q, fill = q)) + geom_area(position = "identity", alpha = 0.15, linewidth = 0) + geom_line(linewidth = 0.9) +
  facet_grid(k ~ p) + scale_colour_manual(values = c(previa = PRE, datos = DAT, posterior = POS)) +
  scale_fill_manual(values = c(previa = PRE, datos = DAT, posterior = POS)) +
  scale_x_continuous(breaks = c(0, .5, 1)) + labs(x = "θ, la probabilidad de cara", y = NULL) + sin_y +
  theme(strip.text.y = element_text(angle = 270, hjust = 0.5))
