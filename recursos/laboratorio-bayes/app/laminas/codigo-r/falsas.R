set.seed(10)
p = matrix(rbinom(20 * 12, 1, .05), 12)
d = expand.grid(f = 1:12, c = 1:20); d$m = as.vector(p)
k = 1:60
a = ggplot(d, aes(c, f, fill = factor(m))) + geom_tile(width = .8, height = .8) + scale_fill_manual(values = c(AGUA, DAT)) + coord_equal() + theme_void() +
  theme(legend.position = "none", plot.title = element_text(face = "bold", size = 13, family = LETRA)) + labs(title = "240 pruebas sin ningún efecto real")
b = ggplot(data.frame(k, p = 1 - .95^k), aes(k, p)) + geom_line(colour = DAT, linewidth = 1.3) + annotate("point", x = c(1, 10, 20), y = 1 - .95^c(1, 10, 20), colour = DAT, size = 3) +
  etq(4, .03, "5 %", hjust = 0) + etq(12.5, .37, "40 %", hjust = 0) + etq(22.5, .6, "64 %", hjust = 0) + scale_y_continuous(breaks = c(0, .5, 1), labels = c("0 %", "50 %", "100 %")) +
  labs(x = "Pruebas que haces", y = NULL, title = "Probabilidad de al menos una falsa alarma")
a / b + plot_layout(heights = c(1, 1))
