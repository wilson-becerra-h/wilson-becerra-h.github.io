medidas = c(1.77, 2.23, 2.70)
x = seq(-1.5, 6.5, 0.02)
d = expand.grid(x = x, talla = 1:4)
d$y = dnorm(d$x, d$talla, 1.2)
post = sapply(1:4, function(m) prod(dnorm(medidas, m, 1.2)))
post = post / sum(post)
d$nombre = paste0("¿Talla ", d$talla, "?  Queda en ", round(100 * post[d$talla]), " %")
pal = data.frame(talla = rep(1:4, each = 3), x = medidas)
pal$y = dnorm(pal$x, pal$talla, 1.2)
pal$nombre = paste0("¿Talla ", pal$talla, "?  Queda en ", round(100 * post[pal$talla]), " %")
ggplot(d, aes(x, y)) + geom_area(fill = POS, alpha = 0.18) + geom_line(colour = POS, linewidth = 0.8) +
  geom_segment(data = pal, aes(xend = x, yend = 0), colour = DAT, linewidth = 1.1) +
  geom_point(data = pal, aes(y = y), colour = DAT, size = 2.6) +
  facet_wrap(~nombre, ncol = 2) + scale_x_continuous(breaks = 0:5) + labs(x = "Tamaño medido", y = NULL) + sin_y
