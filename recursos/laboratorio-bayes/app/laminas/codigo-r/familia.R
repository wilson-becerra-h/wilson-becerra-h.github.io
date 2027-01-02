t = seq(0.005, 0.995, 0.005)
d = expand.grid(t = t, a = c(0.5, 1, 2, 5, 15), b = c(0.5, 1, 2, 5, 15))
d$y = pmin(dbeta(d$t, d$a, d$b), 5)
ggplot(d, aes(t, y)) + geom_area(fill = PRE, alpha = 0.3) + geom_line(colour = PRE, linewidth = 0.7) +
  facet_grid(b ~ a, labeller = labeller(a = function(x) paste("a =", x), b = function(x) paste("b =", x))) +
  scale_x_continuous(breaks = c(0, 1)) + labs(x = "θ", y = NULL) + sin_y + theme(panel.spacing = unit(4, "pt"), strip.text.y = element_text(angle = 270, hjust = .5))
