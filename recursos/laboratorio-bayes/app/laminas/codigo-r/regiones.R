x = seq(-3, 3, .02); L = cbind(A = 0, B = .5 + 1.6 * x, C = -.3 - 1.3 * x); p = exp(L) / rowSums(exp(L))
d = data.frame(x = rep(x, 3), k = rep(c("Partido A", "Partido B", "Partido C"), each = length(x)), p = as.vector(p))
a = ggplot(d, aes(x, p, fill = k)) + geom_area(alpha = .8) + scale_fill_manual(values = c(PRE, POS, DAT)) + scale_y_continuous(breaks = c(0, .5, 1), labels = c("0 %", "50 %", "100 %")) +
  etq(-2.1, .25, "Partido C", fontface = "bold", colour = "#FFFFFE") + etq(1.9, .4, "Partido B", fontface = "bold", colour = "#FFFFFE") + etq(0.05, .88, "A", fontface = "bold", colour = "#FFFFFE") + labs(x = "Ideología, de izquierda a derecha", y = "Probabilidad")
a
