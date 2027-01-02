S = matrix(c(1, .9, .9, 1), 2); P = solve(S)
g = expand.grid(x = seq(-3, 3, .06), y = seq(-3, 3, .06))
g$z = exp(-.5 * (P[1, 1] * g$x^2 + 2 * P[1, 2] * g$x * g$y + P[2, 2] * g$y^2))
set.seed(3); q = c(-1.8, -2); tr = NULL; pt = data.frame(x = q[1], y = q[2])
for (k in 1:7) { p = rnorm(2); e = .12; p = p - e / 2 * P %*% q
  for (i in 1:14) { q = q + e * p; p = p - e * P %*% q; tr = rbind(tr, data.frame(k = k, x = q[1], y = q[2])) }
  pt = rbind(pt, data.frame(x = q[1], y = q[2])) }
set.seed(3); m = c(-1.8, -2); M = data.frame(x = m[1], y = m[2])
f = function(v) exp(-.5 * t(v) %*% P %*% v)
for (i in 1:98) { n = m + rnorm(2, 0, .35); if (runif(1) < f(n) / f(m)) m = n; M = rbind(M, data.frame(x = m[1], y = m[2])) }
pin = function(t) ggplot() + geom_contour(data = g, aes(x, y, z = z), colour = GRIS, alpha = .6, bins = 5, linewidth = .35) +
  coord_equal(xlim = c(-3, 3), ylim = c(-3, 3)) + labs(x = "β₀", y = "β₁", title = t)
pin("Metropolis") + geom_path(data = M, aes(x, y), colour = PRE, linewidth = .5) + geom_point(data = M, aes(x, y), colour = PRE, size = 1) +
  pin("Stan (HMC)") + geom_path(data = tr, aes(x, y), colour = POS, linewidth = .5) + geom_point(data = pt, aes(x, y), colour = POS, size = 2.8)
