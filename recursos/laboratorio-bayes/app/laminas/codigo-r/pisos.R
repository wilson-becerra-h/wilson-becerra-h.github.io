t = seq(0.001, .999, .002)
k = function(w, k) dbeta(t, w * (k - 2) + 1, (1 - w) * (k - 2) + 1)
fab = c(.35, .7); set.seed(6)
d1 = data.frame(t = t, y = dbeta(t, 2, 2), p = "1. La liga")
d2 = do.call(rbind, lapply(1:2, function(i) data.frame(t = t, y = k(fab[i], 20), g = i, p = "2. Cada posición")))
d3 = do.call(rbind, lapply(1:6, function(i) { g = (i > 3) + 1; th = rbeta(1, fab[g] * 18 + 1, (1 - fab[g]) * 18 + 1); data.frame(t = t, y = k(th, 60), g = g, i = i, p = "3. Cada jugador") }))
b = scale_x_continuous(breaks = c(0, .5, 1)); col = list(scale_colour_manual(values = c(PRE, POS)), scale_fill_manual(values = c(PRE, POS)))
a = ggplot(d1, aes(t, y)) + geom_area(fill = GRIS, alpha = .25) + geom_line(colour = GRIS, linewidth = 1)
c2 = ggplot(d2, aes(t, y, group = g, colour = factor(g), fill = factor(g))) + geom_area(position = "identity", alpha = .25) + geom_line(linewidth = 1) + col
c3 = ggplot(d3, aes(t, y, group = i, colour = factor(g), fill = factor(g))) + geom_area(position = "identity", alpha = .12) + geom_line(linewidth = .8) + col
(a + facet_wrap(~p) + b + sin_y + labs(x = NULL)) / (c2 + facet_wrap(~p) + b + sin_y + labs(x = NULL)) / (c3 + facet_wrap(~p) + b + sin_y + labs(x = "Habilidad para batear (valores exagerados para verlos)"))
