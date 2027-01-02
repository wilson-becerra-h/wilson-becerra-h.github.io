N = 24; z = 7
f1 = data.frame(k = "Paré en 24 tiradas", x = (0:N) / N, p = dbinom(0:N, N, .5))
n = 7:60
f2 = data.frame(k = "Paré en 7 caras", x = z / n, p = z / n * dbinom(z, n, .5))
d = rbind(f1, f2); d$raro = d$x <= z / N + 1e-9
s = tapply(d$p * d$raro, d$k, sum); d$k = factor(paste0(d$k, ".  Valor p = ", round(s[d$k], 3)))
d$k = factor(d$k, levels = rev(levels(d$k))[order(!grepl("24", rev(levels(d$k))))])
ggplot(d, aes(x, p, colour = raro)) + geom_segment(aes(xend = x, yend = 0), linewidth = 1.9) +
  geom_vline(xintercept = z / N, linetype = 2, colour = INK) + facet_wrap(~k, ncol = 1, scales = "free_y") + scale_colour_manual(values = c(LINEA, DAT)) +
  scale_x_continuous(breaks = c(0, .25, .5, .75, 1)) + labs(x = "Proporción de caras que podría haber salido", y = NULL) + sin_y
