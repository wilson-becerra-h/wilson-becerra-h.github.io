causas = c("Lluvia", "Riego", "Tubería", "Vecino")
d = data.frame(
  momento = factor(rep(c("Al principio", "No ha llovido", "El vecino no está", "No hay riego puesto"), each = 4),
    levels = c("Al principio", "No ha llovido", "El vecino no está", "No hay riego puesto")),
  causa = factor(rep(causas, 4), levels = causas),
  p = c(.25, .25, .25, .25,  0, 1/3, 1/3, 1/3,  0, .5, .5, 0,  0, 0, 1, 0))
ggplot(d, aes(causa, p)) +
  geom_col(aes(fill = momento == "Al principio"), width = 0.62) +
  geom_text(aes(label = ifelse(p > 0, paste0(round(100 * p), " %"), "fuera")), vjust = -0.4, size = 4.1, family = LETRA) +
  facet_wrap(~momento, ncol = 2) + scale_fill_manual(values = c(POS, PRE)) +
  scale_y_continuous(limits = c(0, 1.18), breaks = NULL) + labs(x = NULL, y = NULL) +
  theme(axis.text.x = element_text(size = 10.5))
