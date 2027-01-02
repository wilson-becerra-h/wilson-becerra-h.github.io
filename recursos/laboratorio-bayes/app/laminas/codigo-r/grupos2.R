set.seed(11)
a = rt(40, 5) * 9 + 100; b = rt(40, 5) * 11 + 107
post = function(y) { n = length(y); mu = seq(85, 125, .2); s = seq(4, 28, .2); g = expand.grid(mu = mu, s = s)
  l = sapply(1:nrow(g), function(i) sum(dt((y - g$mu[i]) / g$s[i], 3, log = TRUE) - log(g$s[i]))); g[sample(nrow(g), 12000, TRUE, exp(l - max(l))), ] }
A = post(a); B = post(b)
dat = data.frame(g = rep(c("Placebo", "Fármaco"), each = 40), y = c(a, b)); dat$g = factor(dat$g, levels = c("Placebo", "Fármaco"))
p1 = ggplot(dat, aes(g, y, colour = g)) + geom_jitter(width = .12, height = 0, size = 2, alpha = .7) +
  geom_violin(aes(fill = g), alpha = .15, colour = NA, trim = FALSE) + scale_colour_manual(values = c(PRE, POS)) + scale_fill_manual(values = c(PRE, POS)) + labs(x = NULL, y = "Puntuación", title = "Los datos")
muestra = function(x, t, r = 0) { h = hdi(x); d = density(x, adjust = 1.3); d = data.frame(x = d$x, y = d$y / max(d$y))
  ggplot(d, aes(x, y)) + geom_area(fill = POS, alpha = .35) + geom_line(colour = POS, linewidth = .9) + geom_vline(xintercept = 0, linetype = 2, colour = INK) +
  annotate("segment", x = h[1], xend = h[2], y = .05, yend = .05, linewidth = 2, colour = INK) + labs(x = NULL, y = NULL, title = t) + sin_y }
p1 / (muestra(B$mu - A$mu, "Diferencia de medias") + muestra((B$mu - A$mu) / sqrt((A$s^2 + B$s^2) / 2), "Tamaño del efecto")) + plot_layout(heights = c(1.3, 1))
