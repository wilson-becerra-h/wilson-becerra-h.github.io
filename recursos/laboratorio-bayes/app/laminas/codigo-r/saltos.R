metro = function(sd, n = 2000) { set.seed(2); x = 0.1; s = numeric(n)
  f = function(t) if (t <= 0 || t >= 1) 0 else dbeta(t, 15, 7)
  for (i in 1:n) { q = x + rnorm(1, 0, sd); if (runif(1) < f(q) / f(x)) x = q; s[i] = x }; s }
nom = c("Salto corto (0.02)", "Salto bueno (0.2)", "Salto largo (2)")
d = do.call(rbind, Map(function(s, n) data.frame(nom = n, i = 1:2000, t = metro(s)), c(.02, .2, 2), nom))
d$nom = factor(d$nom, levels = nom)
a = ggplot(d[d$i <= 400, ], aes(t, i)) + geom_path(colour = POS, linewidth = 0.4) + facet_wrap(~nom, ncol = 1) +
  scale_y_continuous(breaks = c(0, 400)) + scale_x_continuous(breaks = c(0, .5, 1), limits = c(0, 1)) + labs(x = "θ", y = "Paso")
b = ggplot(d, aes(t)) + geom_histogram(aes(y = after_stat(density)), binwidth = 0.03, fill = POS, alpha = 0.55) +
  geom_function(fun = function(t) dbeta(t, 15, 7), colour = INK, linewidth = 0.8) + facet_wrap(~nom, ncol = 1) +
  scale_x_continuous(breaks = c(0, .5, 1), limits = c(0, 1)) + labs(x = "θ", y = NULL) + sin_y + theme(strip.text = element_text(colour = "#FFFFFF00"))
a + b
