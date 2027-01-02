set.seed(4)
alto = rnorm(57, 66, 3.6)
peso = 158 + 4.1 * (alto - 66) + rnorm(57, 0, 27)
m = lm(peso ~ alto)
b = MASS::mvrnorm(60, coef(m), vcov(m))
xs = seq(57, 76, 0.5)
banda = as.data.frame(predict(m, data.frame(alto = xs), interval = "prediction"))
ggplot() +
  geom_ribbon(aes(xs, ymin = banda$lwr, ymax = banda$upr), fill = POS, alpha = 0.12) +
  geom_abline(aes(intercept = b[, 1], slope = b[, 2]), colour = POS, alpha = 0.3, linewidth = 0.4) +
  geom_point(aes(alto, peso), colour = DAT, size = 2.2, alpha = 0.85) +
  paso(58.6, 95, 1) + paso(74, 192, 2) + paso(74.5, 262, 3) +
  coord_cartesian(xlim = c(57, 76), ylim = c(55, 275)) + labs(x = "Altura (pulgadas)", y = "Peso (libras)")
