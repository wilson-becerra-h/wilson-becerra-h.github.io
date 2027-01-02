set.seed(7)
gr = c("Sola", "1 preñada", "8 preñadas", "1 virgen", "8 vírgenes"); mu = c(63.6, 64.8, 63.4, 56.8, 38.7)
d = data.frame(g = factor(rep(gr, each = 25), levels = rev(gr)), y = as.vector(sapply(mu, function(m) { e = rnorm(25); m + 14.5 * (e - mean(e)) / sd(e) })))
s = sqrt(mean(tapply(d$y, d$g, var)))
po = do.call(rbind, lapply(levels(d$g), function(k) data.frame(g = k, y = rnorm(6000, mean(d$y[d$g == k]), s / 5))))
po$g = factor(po$g, levels = levels(d$g))
ggplot(d, aes(y, g)) + ggridges::geom_density_ridges(data = po, aes(fill = g == "8 vírgenes"), scale = .8, colour = NA, alpha = .75, bandwidth = .8) +
  geom_point(position = position_nudge(y = -.12), colour = DAT, alpha = .45, size = 1.7) +
  geom_vline(xintercept = mean(d$y), linetype = 2, colour = INK) + scale_fill_manual(values = c(POS, PRE)) +
  paso(97, 4.88, 1) + paso(74, 4.55, 2) + paso(50, 1.6, 3) + labs(x = "Días de vida", y = NULL) + theme(axis.text.y = element_text(colour = INK, size = 12))
