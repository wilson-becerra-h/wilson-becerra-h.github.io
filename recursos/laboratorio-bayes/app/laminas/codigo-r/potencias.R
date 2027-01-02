exito = function(N) { z = 0:N; sapply(z, function(z) { h = HDInterval(z + 1, N - z + 1); h[1] > .5 || h[2] < .5 }) }
HDInterval = function(a, b) { f = function(p) qbeta(p + .95, a, b) - qbeta(p, a, b); p = optimize(f, c(0, .05))$minimum; qbeta(c(p, p + .95), a, b) }
N = seq(10, 200, 10); E = lapply(N, exito)
d = do.call(rbind, lapply(c(.5, .55, .6, .65, .7, .8), function(t) data.frame(t = t, N = N, p = mapply(function(n, e) sum(dbinom(0:n, n, t)[e]), N, E))))
ggplot(d, aes(N, p, group = t, colour = t == .65)) + annotate("rect", xmin = 10, xmax = 200, ymin = .8, ymax = 1.02, fill = ORO, alpha = .25) +
  geom_line(linewidth = 1) + geom_text(data = d[d$N == 200, ], aes(label = paste("θ =", t)), hjust = 0, nudge_x = 3, size = 4, family = LETRA, nudge_y = c(0, 0, -.01, -.065, .0, .045)) +
  scale_colour_manual(values = c(GRIS, POS)) + scale_y_continuous(breaks = c(0, .5, .8, 1), labels = c("0 %", "50 %", "80 %", "100 %")) +
  coord_cartesian(xlim = c(10, 236), ylim = c(0, 1.05)) + scale_x_continuous(breaks = c(50, 100, 150, 200)) + labs(x = "Tiradas", y = "Potencia")
