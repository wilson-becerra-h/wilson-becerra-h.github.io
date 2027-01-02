a = 10^seq(-3, 1, .02); z = 15; N = 24
bf = exp(lbeta(z + a, N - z + a) - lbeta(a, a)) / .5^N
H = t(sapply(a, function(a) { x = qbeta(c(.025, .975), z + a, N - z + a); c(x, (z + a) / (N + 2 * a)) }))
p1 = ggplot(data.frame(a, bf), aes(a, bf)) + annotate("rect", xmin = 1e-3, xmax = 10, ymin = 1/3, ymax = 3, fill = ORO, alpha = .3) +
  geom_line(colour = DAT, linewidth = 1.2) + scale_x_log10(labels = function(x) x) + scale_y_log10(breaks = c(.01, .1, 1), labels = c("1/100", "1/10", "1")) +
  labs(x = NULL, y = NULL, title = "Factor de Bayes a favor de «trucada»") + paso(.003, .035, 1)
p2 = ggplot(data.frame(a, l = H[, 1], u = H[, 2], m = H[, 3]), aes(a, m)) + geom_ribbon(aes(ymin = l, ymax = u), fill = POS, alpha = .25) +
  geom_line(colour = POS, linewidth = 1.2) + geom_hline(yintercept = .5, linetype = 2, colour = INK) + scale_x_log10(labels = function(x) x) +
  labs(x = "Previa beta(a, a): más vaga a la izquierda", y = NULL, title = "Estimación de θ, con su intervalo") + coord_cartesian(ylim = c(.3, .9)) + paso(.003, .78, 2)
p1 / p2
