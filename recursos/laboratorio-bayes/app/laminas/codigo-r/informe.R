set.seed(3)
t = qbeta((1:30000 - .5) / 30000, 326, 176); h = hdi(t); d = density(t); d = data.frame(x = d$x, y = d$y)
ggplot(d, aes(x, y)) + annotate("rect", xmin = .45, xmax = .55, ymin = 0, ymax = 19, fill = ORO, alpha = .35) + geom_area(fill = POS, alpha = .35) + geom_line(colour = POS, linewidth = 1) +
  annotate("segment", x = h[1], xend = h[2], y = .7, yend = .7, linewidth = 2.4, colour = INK) + etq(h[1], 2.2, sprintf("%.3f", h[1]), hjust = .8) + etq(h[2], 2.2, sprintf("%.3f", h[2]), hjust = .2) +
  etq(.65, 19.9, "moda 0.65", fontface = "bold") + etq(.5, 17.8, "ROPE", fontface = "bold") +
  paso(.65, 11, 1) + paso(.65, 2.4, 2) + paso(.5, 9, 3) + coord_cartesian(xlim = c(.44, .74), ylim = c(0, 20.5)) + labs(x = "θ, la probabilidad de cara", y = NULL) + sin_y
