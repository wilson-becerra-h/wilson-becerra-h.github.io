set.seed(2)
part = runif(50, 5, 80); gasto = 8.5 - .045 * part + rnorm(50, 0, .9); gasto = 15 - gasto
nota = 1070 - 2.9 * part + 13 * gasto + rnorm(50, 0, 18)
g = cut(part, c(0, 25, 50, 80), labels = c("Pocos", "Algunos", "Muchos"))
d = data.frame(gasto, nota, g)
a = ggplot(d, aes(gasto, nota)) + geom_point(colour = GRIS, size = 2.2) + geom_smooth(method = "lm", formula = y ~ x, se = FALSE, colour = DAT, linewidth = 1.3) + labs(x = "Gasto por alumno", y = "Nota media", title = "Todo junto: baja")
b = ggplot(d, aes(gasto, nota, colour = g)) + geom_point(size = 2.2) + geom_smooth(method = "lm", formula = y ~ x, se = FALSE, linewidth = 1.3) + scale_colour_manual(values = c(PRE, DAT, POS)) + labs(x = "Gasto por alumno", y = NULL, title = "Por grupos: sube") + theme(axis.text.y = element_blank())
a + b
