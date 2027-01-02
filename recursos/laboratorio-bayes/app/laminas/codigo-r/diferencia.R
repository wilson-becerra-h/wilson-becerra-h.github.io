set.seed(1)
t1 = rbeta(40000, 2 + 6, 2 + 2); t2 = rbeta(40000, 2 + 2, 2 + 5)
dif = t1 - t2
h = hdi(dif); de = density(dif, adjust = 1.4); de = data.frame(x = de$x, y = de$y)
ggplot(de, aes(x, y)) + geom_area(fill = POS, alpha = 0.2) +
  geom_area(data = de[de$x > h[1] & de$x < h[2], ], fill = POS, alpha = 0.45) + geom_line(colour = POS, linewidth = 1) +
  geom_vline(xintercept = 0, colour = INK, linetype = 2) +
  annotate("segment", x = h[1], xend = h[2], y = 0.09, yend = 0.09, linewidth = 2.2, colour = INK) +
  etq(h[1], 0.27, round(h[1], 2)) + etq(h[2], 0.27, round(h[2], 2)) +
  etq(-.33, 1.1, paste0(round(100 * mean(dif < 0), 1), " %\npor debajo")) + etq(.83, 1.25, paste0(round(100 * mean(dif > 0), 1), " %\npor encima")) +
  paso(median(dif), 2.02, 1) + paso(median(dif), 0.33, 2) + paso(0.02, 1.95, 3) +
  coord_cartesian(ylim = c(0, 2.1), xlim = c(-.5, 1)) + labs(x = "Diferencia entre las dos monedas, θ₁ − θ₂", y = NULL) + sin_y
