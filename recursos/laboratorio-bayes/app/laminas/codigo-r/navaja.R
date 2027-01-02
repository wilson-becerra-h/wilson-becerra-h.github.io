N = 20; z = 0:N
d = rbind(data.frame(m = "Modelo simple: la moneda es justa", z = z, p = dbinom(z, N, .5)),
  data.frame(m = "Modelo flexible: cualquier θ vale", z = z, p = 1 / (N + 1)))
d$m = factor(d$m, levels = unique(d$m))
ggplot(d, aes(z, p)) + annotate("rect", xmin = 5.5, xmax = 14.5, ymin = 0, ymax = .2, fill = ORO, alpha = .25) +
  geom_col(aes(fill = m), width = .7) + facet_wrap(~m, ncol = 1) + scale_fill_manual(values = c(PRE, POS)) +
  geom_hline(yintercept = 1 / 21, linetype = 2, colour = INK, linewidth = .4) +
  pasos(data.frame(m = factor(levels(d$m), levels = levels(d$m)), x = c(3.2, 17.5), y = c(.12, .1), n = 1:2)) +
  scale_y_continuous(breaks = c(0, .1), labels = c("0 %", "10 %"), limits = c(0, .2)) + labs(x = "Caras en 20 tiradas", y = "Lo que predecía cada modelo")
