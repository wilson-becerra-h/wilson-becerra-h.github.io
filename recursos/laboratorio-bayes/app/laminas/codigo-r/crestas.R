set.seed(8)
y = rbinom(100, 1, 0.7)
cortes = c(0, 1, 3, 5, 10, 20, 50, 100)
t = seq(0, 1, 0.004)
d = do.call(rbind, lapply(cortes, function(n) {
  z = sum(head(y, n))
  data.frame(n = n, t = t, y = dbeta(t, 1 + z, 1 + n - z), et = paste0(n, " tiradas, ", z, " caras")) }))
d$fila = match(d$n, rev(cortes))
ggplot(d, aes(t, fila, height = y / 4.6, group = fila)) + geom_vline(xintercept = 0.7, linetype = 2, colour = INK) +
  ggridges::geom_ridgeline(aes(fill = n == 0), colour = INK, alpha = 0.75, linewidth = 0.35) +
  scale_fill_manual(values = c(POS, PRE)) + scale_x_continuous(breaks = c(0, .25, .5, .7, 1)) +
  scale_y_continuous(breaks = length(cortes):1, labels = unique(d$et)) + labs(x = "θ, la probabilidad de cara", y = NULL) +
  theme(panel.grid.major.y = element_blank(), axis.text.y = element_text(vjust = 0))
