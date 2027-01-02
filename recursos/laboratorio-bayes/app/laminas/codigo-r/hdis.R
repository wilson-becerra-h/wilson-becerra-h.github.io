x = seq(0, 1, 0.001)
formas = list("Simétrica" = dbeta(x, 15, 15), "Torcida" = dbeta(x, 2, 9),
  "Con dos montañas" = 0.5 * dbeta(x, 14, 42) + 0.5 * dbeta(x, 42, 14))
d = do.call(rbind, lapply(names(formas), function(k) {
  y = formas[[k]]; o = sort(y, decreasing = TRUE)
  nivel = o[which(cumsum(o) / sum(o) >= 0.95)[1]]
  data.frame(forma = k, x = x, y = y, nivel = nivel, dentro = y >= nivel) }))
d$forma = factor(d$forma, levels = names(formas))
ggplot(d, aes(x, y)) +
  geom_area(fill = LINEA) +
  geom_ribbon(aes(ymin = 0, ymax = ifelse(dentro, y, NA)), fill = POS, alpha = 0.55) +
  geom_line(colour = POS, linewidth = 0.9) +
  geom_hline(aes(yintercept = nivel), colour = INK, linetype = 2, linewidth = 0.4) +
  facet_wrap(~forma, ncol = 1, scales = "free_y") + labs(x = "Valor del parámetro", y = NULL) + sin_y +
  pasos(data.frame(forma = factor(names(formas), levels = names(formas)), x = c(0.5, 0.62, 0.5), y = c(2, 0.9, 1.3), n = 1:3))
