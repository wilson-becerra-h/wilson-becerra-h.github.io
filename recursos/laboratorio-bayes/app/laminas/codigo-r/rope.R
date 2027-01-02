d = data.frame(caso = 6:1, l = c(.62, .44, .46, .505, .492, .30), u = c(.70, .68, .54, .545, .508, .44),
  que = c("Rechazo", "Espero", "Espero", "Espero", "Acepto", "Rechazo"))
d$que[3] = ifelse(d$l[3] > .45 & d$u[3] < .55, "Acepto", d$que[3]); d$que[4] = "Acepto"
ggplot(d, aes(y = caso)) + annotate("rect", xmin = .45, xmax = .55, ymin = .4, ymax = 6.9, fill = ORO, alpha = .35) + etq(.5, 6.75, "ROPE", fontface = "bold") +
  geom_vline(xintercept = .5, linetype = 2, colour = INK) +
  geom_segment(aes(x = l, xend = u, yend = caso, colour = que), linewidth = 3.4, lineend = "round") + geom_point(aes((l + u) / 2), colour = "#FFFFFF", size = 1.8) +
  geom_text(aes(x = .76, label = que, colour = que), hjust = 0, size = 4.6, fontface = "bold", family = LETRA) +
  geom_text(aes(x = .24, label = 7 - caso), size = 4.5, family = LETRA, fontface = "bold") +
  scale_colour_manual(values = c(Rechazo = DAT, Espero = GRIS, Acepto = POS)) + coord_cartesian(xlim = c(.22, .93), ylim = c(.7, 6.9)) +
  scale_x_continuous(breaks = c(.3, .4, .5, .6, .7)) + labs(x = "θ, con el HDI de seis estudios", y = NULL) + sin_y
