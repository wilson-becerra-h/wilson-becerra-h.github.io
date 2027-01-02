library(rjags)
z = c(1, 2, rep(3, 8), rep(4, 5), rep(5, 7), 6, 6, 7, 7, 7, 8)
modelo = "model { for (s in 1:28) { z[s] ~ dbin(t[s], 10); t[s] ~ dbeta(w*(k-2)+1, (1-w)*(k-2)+1) }
  w ~ dbeta(1, 1); k <- m + 2; m ~ dgamma(0.01, 0.01) }"
set.seed(1)
j = jags.model(textConnection(modelo), list(z = z), n.chains = 4, quiet = TRUE); update(j, 2000, progress.bar = "none")
M = as.matrix(coda.samples(j, c("t", "w"), 20000, thin = 4, progress.bar = "none"))
d = data.frame(s = 1:28, dato = z / 10, t(apply(M[, 1:28], 2, function(x) c(hdi(x), mean(x)))))
w = mean(M[, "w"])
ggplot(d) + geom_vline(xintercept = 0.5, linetype = 2, colour = GRIS) + geom_vline(xintercept = w, colour = PRE, linewidth = 1) +
  geom_segment(aes(x = X1, xend = X2, y = s, yend = s), colour = POS, alpha = .35, linewidth = 2.2) +
  geom_segment(aes(x = dato, xend = X3, y = s, yend = s), colour = DAT, linewidth = .5, arrow = arrow(length = unit(4, "pt"))) +
  geom_point(aes(dato, s), colour = DAT, size = 2) + geom_point(aes(X3, s), colour = POS, size = 2.4) +
  paso(.1, 4.2, 1) + paso(w - .045, 30.3, 2) + paso(.8, 25, 3) +
  coord_cartesian(ylim = c(1, 30.6)) + scale_x_continuous(breaks = c(.1, .3, .5, .7), labels = function(x) paste(100 * x, "%")) +
  labs(x = "Aciertos", y = "28 practicantes, de menos a más aciertos") + theme(axis.text.y = element_blank())
