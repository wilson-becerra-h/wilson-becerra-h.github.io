n = HairEyeColor[, , 1] + HairEyeColor[, , 2]
n = t(n[c("Black", "Brown", "Red", "Blond"), c("Brown", "Blue", "Hazel", "Green")])
e = outer(rowSums(n), colSums(n)) / sum(n)
d = data.frame(o = factor(rep(c("Marrones", "Azules", "Avellana", "Verdes"), 4), levels = rev(c("Marrones", "Azules", "Avellana", "Verdes"))),
  p = factor(rep(c("Negro", "Castaño", "Pelirrojo", "Rubio"), each = 4), levels = c("Negro", "Castaño", "Pelirrojo", "Rubio")), n = as.vector(n), e = as.vector(e))
d$r = log2(d$n / d$e)
ggplot(d, aes(p, o)) + geom_tile(aes(fill = r > 0, alpha = pmin(abs(r), 2)), colour = "#FFFFFF", linewidth = 1.5) +
  geom_text(aes(label = n), size = 5.4, fontface = "bold", family = LETRA, vjust = -.1) + geom_text(aes(label = paste0("(", round(e), ")")), size = 3.9, vjust = 1.75, family = LETRA) +
  scale_fill_manual(values = c(PRE, POS)) + scale_alpha(range = c(.05, .75)) + labs(x = "Pelo", y = "Ojos") + theme(panel.grid = element_blank(), axis.text = element_text(colour = INK, size = 12))
