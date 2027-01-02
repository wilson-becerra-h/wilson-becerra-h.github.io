set.seed(5)
x = rnorm(110, 66, 3.6); y = rbinom(110, 1, plogis(.6 * (x - 66)))
m = glm(y ~ x, binomial); b = MASS::mvrnorm(40, coef(m), vcov(m)); xs = seq(56, 77, .2)
d = do.call(rbind, lapply(1:40, function(i) data.frame(i, x = xs, p = plogis(b[i, 1] + b[i, 2] * xs)))); u = -coef(m)[1] / coef(m)[2]
ggplot() + geom_line(data = d, aes(x, p, group = i), colour = POS, alpha = .3, linewidth = .5) + geom_jitter(aes(x, y), height = .03, width = 0, colour = DAT, alpha = .6, size = 2.2) +
  annotate("segment", x = u, xend = u, y = 0, yend = .5, linetype = 2, colour = INK) + annotate("segment", x = 56, xend = u, y = .5, yend = .5, linetype = 2, colour = INK) +
  paso(u + 1.5, .1, 1) + paso(70.5, .68, 2) + paso(59, .2, 3) +
  scale_y_continuous(breaks = c(0, .5, 1), labels = c("No", "50 %", "Sí")) + labs(x = "Altura (pulgadas)", y = "¿Es hombre?")
