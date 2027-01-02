ar = function(r, n = 600, ini = 0) { x = numeric(n); x[1] = ini; for (i in 2:n) x[i] = r * x[i - 1] + rnorm(1, 0, sqrt(1 - r^2)); x }
set.seed(9)
d = do.call(rbind, lapply(1:3, function(k) rbind(
  data.frame(q = "Sana", k = k, i = 1:600, x = ar(.2)),
  data.frame(q = "Enferma", k = k, i = 1:600, x = ar(.995, ini = c(-4, 0, 4)[k])))))
d$q = factor(d$q, levels = c("Sana", "Enferma")); d$k = factor(d$k)
col = scale_colour_manual(values = c(PRE, DAT, POS))
a = ggplot(d, aes(i, x, colour = k)) + geom_line(linewidth = 0.35, alpha = 0.8) + facet_wrap(~q) + col + scale_x_continuous(breaks = c(0, 300, 600)) + labs(x = "Paso", y = "Valor")
b = ggplot(d, aes(x, colour = k)) + geom_density(linewidth = 0.9) + facet_wrap(~q) + col + labs(x = "Valor", y = NULL) + sin_y + theme(strip.text = element_blank())
ac = do.call(rbind, lapply(levels(d$q), function(q) data.frame(q = q, k = 0:25, r = acf(d$x[d$q == q & d$k == 1], 25, plot = FALSE)$acf[, 1, 1])))
ac$q = factor(ac$q, levels = levels(d$q))
c3 = ggplot(ac, aes(k, r)) + geom_col(fill = POS, width = 0.6) + facet_wrap(~q) + scale_y_continuous(breaks = c(0, 1)) + labs(x = "Distancia entre pasos", y = "Parecido") + theme(strip.text = element_blank())
a / b / c3 + plot_layout(heights = c(1.2, 0.8, 0.8))
