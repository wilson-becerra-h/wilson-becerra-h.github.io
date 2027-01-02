y = c(-2, -1.3, -.8, -.4, 0, .3, .7, 1.1, 1.6, 9, 11)
nll = function(p) -sum(dt((y - p[1]) / exp(p[2]), 2, log = TRUE) - p[2])
o = optim(c(0, 0), nll)$par; x = seq(-10, 15, .05)
d = rbind(data.frame(k = "Campana normal", x, y = dnorm(x, mean(y), sd(y))), data.frame(k = "Distribución t", x, y = dt((x - o[1]) / exp(o[2]), 2) / exp(o[2])))
ggplot(d, aes(x, y)) + geom_area(aes(fill = k), alpha = .2) + geom_line(aes(colour = k), linewidth = 1.1) +
  geom_point(data = data.frame(x = y), aes(x, 0), colour = DAT, size = 3) + facet_wrap(~k, ncol = 1) +
  geom_vline(data = data.frame(k = c("Campana normal", "Distribución t"), m = c(mean(y), o[1])), aes(xintercept = m), linetype = 2, colour = INK) +
  scale_colour_manual(values = c(PRE, POS)) + scale_fill_manual(values = c(PRE, POS)) + labs(x = NULL, y = NULL) + sin_y +
  pasos(data.frame(k = c("Campana normal", "Distribución t", "Distribución t"), x = c(4.2, 2.2, 10), y = c(.16, .2, .07), n = 1:3))
