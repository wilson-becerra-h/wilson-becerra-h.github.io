dens = function(x, y) dbeta(x, 8, 4) * dbeta(y, 4, 7)
g = expand.grid(x = seq(0, 1, .01), y = seq(0, 1, .01)); g$z = dens(g$x, g$y)
set.seed(5)
x = c(.15, .9); M = matrix(x, 1)
for (i in 1:60) { q = x + rnorm(2, 0, .13); if (all(q > 0 & q < 1) && runif(1) < dens(q[1], q[2]) / dens(x[1], x[2])) x = q; M = rbind(M, x) }
x = c(.15, .9); G = matrix(x, 1)
for (i in 1:30) { x[1] = rbeta(1, 8, 4); G = rbind(G, x); x[2] = rbeta(1, 4, 7); G = rbind(G, x) }
p = rbind(data.frame(k = "Metropolis", x = M[, 1], y = M[, 2]), data.frame(k = "Gibbs", x = G[, 1], y = G[, 2]))
p$k = factor(p$k, levels = c("Metropolis", "Gibbs"))
ggplot() + geom_contour(data = g, aes(x, y, z = z), colour = GRIS, alpha = 0.6, bins = 6, linewidth = 0.35) +
  geom_path(data = p, aes(x, y), colour = POS, linewidth = 0.45) + geom_point(data = p, aes(x, y), colour = POS, size = 1.3) +
  geom_point(data = data.frame(x = .15, y = .9), aes(x, y), colour = DAT, size = 3.6) +
  facet_wrap(~k) + coord_equal(xlim = c(0, 1), ylim = c(0, 1)) + scale_x_continuous(breaks = c(0, .5, 1)) + scale_y_continuous(breaks = c(0, .5, 1)) +
  labs(x = "θ de la moneda 1", y = "θ de la moneda 2")
