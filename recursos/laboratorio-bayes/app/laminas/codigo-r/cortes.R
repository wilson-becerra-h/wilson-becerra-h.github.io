th = c(1.5, 2.5, 3.5, 4.5); x = seq(-3, 9, .02)
hace = function(mu, s, t) { d = data.frame(x, y = dnorm(x, mu, s), k = findInterval(x, th) + 1); p = diff(pnorm(c(-Inf, th, Inf), mu, s))
  a = ggplot(d, aes(x, y)) + geom_area(aes(alpha = factor(k), group = k), fill = POS) + geom_line(colour = POS, linewidth = .9) + geom_vline(xintercept = th, colour = INK, linewidth = .4, linetype = 2) +
    scale_alpha_manual(values = c(.15, .3, .5, .7, .9)) + labs(x = "Lo que se siente", y = NULL, title = t) + sin_y + scale_x_continuous(breaks = c(0, 3, 6))
  b = ggplot(data.frame(k = 1:5, p), aes(k, p)) + geom_col(aes(alpha = factor(k)), fill = POS, width = .7) + geom_text(aes(label = paste0(round(100 * p), " %")), vjust = -.35, size = 3.5, family = LETRA) +
    scale_alpha_manual(values = c(.25, .4, .55, .75, .95)) + coord_cartesian(ylim = c(0, .72)) + labs(x = "Lo que se responde", y = NULL) + sin_y
  a / b }
hace(3, 1, "Gustos parecidos") | hace(3, 3, "Amor u odio")
