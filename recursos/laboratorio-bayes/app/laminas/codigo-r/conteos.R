d = expand.grid(k = 0:16, l = c(1, 3, 8)); d$p = dpois(d$k, d$l); d$n = factor(paste("λ =", d$l), levels = paste("λ =", c(1, 3, 8)))
ggplot(d, aes(k, p)) + geom_col(fill = POS, alpha = .8, width = .72) + geom_vline(aes(xintercept = l), linetype = 2, colour = INK) + facet_wrap(~n, ncol = 1) +
  scale_x_continuous(breaks = seq(0, 16, 2)) + scale_y_continuous(breaks = c(0, .3), labels = c("0 %", "30 %")) + labs(x = "Llamadas en un día", y = "Probabilidad")
