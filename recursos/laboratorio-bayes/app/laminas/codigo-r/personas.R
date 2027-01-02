set.seed(5)
J = 12; n = c(rep(8, 11), 3); b = rnorm(J, 3.4, .7); a = rnorm(J, 30, 6)
d = do.call(rbind, lapply(1:J, function(j) data.frame(j, x = 1:n[j], y = a[j] + b[j] * (1:n[j]) + rnorm(n[j], 0, 3.5))))
m = suppressMessages(lme4::lmer(y ~ x + (x | j), d)); cj = coef(m)$j
so = t(sapply(1:J, function(j) coef(lm(y ~ x, d[d$j == j, ]))))
r = rbind(data.frame(j = 1:J, a = so[, 1], b = so[, 2], k = "Cada una sola"), data.frame(j = 1:J, a = cj[, 1], b = cj[, 2], k = "Con jerarquía"))
r$nom = paste("Persona", r$j); d$nom = factor(paste("Persona", d$j), levels = paste("Persona", 1:J)); r$nom = factor(r$nom, levels = levels(d$nom))
ggplot(d, aes(x, y)) + geom_abline(data = r, aes(intercept = a, slope = b, colour = k), linewidth = 1) + geom_point(colour = DAT, size = 1.7) +
  facet_wrap(~nom, ncol = 4) + scale_colour_manual(values = c("Cada una sola" = PRE, "Con jerarquía" = POS)) +
  coord_cartesian(ylim = c(20, 72)) + scale_x_continuous(breaks = c(2, 6)) + labs(x = "Semana", y = "Puntos") + theme(strip.text = element_text(size = 11), panel.spacing = unit(5, "pt"))
