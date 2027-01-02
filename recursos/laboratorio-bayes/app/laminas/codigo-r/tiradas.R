set.seed(3)
d = do.call(rbind, lapply(1:25, function(i) {
  y = rbinom(1000, 1, 0.5)
  data.frame(i = i, n = 1:1000, p = cumsum(y) / 1:1000) }))
d = d[d$n %in% unique(round(10^seq(0, 3, 0.04))), ]
ggplot(d, aes(n, p, group = i)) + geom_hline(yintercept = 0.5, colour = INK, linetype = 2) +
  geom_line(colour = POS, alpha = 0.3, linewidth = 0.5) +
  geom_line(data = d[d$i == 7, ], colour = DAT, linewidth = 1.2) +
  scale_x_log10(breaks = c(1, 10, 100, 1000)) + scale_y_continuous(breaks = c(0, .5, 1), labels = c("0 %", "50 %", "100 %")) +
  paso(1.9, 0.93, 1) + paso(30, 0.78, 2) + paso(600, 0.62, 3) +
  labs(x = "Número de tiradas", y = "Proporción de caras")
