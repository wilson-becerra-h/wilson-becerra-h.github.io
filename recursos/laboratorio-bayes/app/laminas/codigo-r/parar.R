set.seed(14)
N = 300
d = do.call(rbind, lapply(1:12, function(i) { z = cumsum(rbinom(N, 1, .5)); n = 1:N
  data.frame(i, n, p = (z + 1) / (n + 2), l = qbeta(.025, z + 1, n - z + 1), u = qbeta(.975, z + 1, n - z + 1)) }))
d = d[d$n >= 5, ]; d$fuera = d$l > .5 | d$u < .5
prim = do.call(rbind, lapply(split(d, d$i), function(x) head(x[x$fuera, ], 1)))
ggplot(d, aes(n, p, group = i)) + geom_hline(yintercept = .5, linetype = 2, colour = INK) + geom_line(colour = POS, alpha = .35, linewidth = .5) +
  geom_point(data = prim, colour = DAT, size = 3.4) + annotate("text", x = 300, y = .86, hjust = 1, size = 4.4, family = LETRA, lineheight = .95,
    label = paste0("La moneda es justa, pero ", nrow(prim), " de 12\nestudios «encuentran» algo si miran siempre")) +
  coord_cartesian(ylim = c(.15, .9)) + labs(x = "Tiradas vistas hasta ahora", y = "Estimación de θ")
