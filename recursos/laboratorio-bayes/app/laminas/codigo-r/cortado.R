set.seed(7)
y = rnorm(500, 100, 15); li = 106; v = y[y <= li]
nll = function(p) -(sum(dnorm(v, p[1], exp(p[2]), log = TRUE)) + sum(y > li) * pnorm(li, p[1], exp(p[2]), lower.tail = FALSE, log.p = TRUE)); o = optim(c(95, 2.5), nll)$par
x = seq(50, 150, .5); k = c("Tirando a los que pasan", "Contando que pasaron")
d = data.frame(k = factor(rep(k, each = length(x)), levels = k), x, y = c(dnorm(x, mean(v), sd(v)), dnorm(x, o[1], exp(o[2]))))
h = data.frame(y = y, dentro = y <= li)
ggplot() + geom_histogram(data = h, aes(y, after_stat(count) / 500 / 4, fill = dentro), binwidth = 4, boundary = 106, alpha = .55) + geom_line(data = d, aes(x, y), colour = POS, linewidth = 1.2) +
  geom_vline(xintercept = li, linetype = 2, colour = INK) + facet_wrap(~k, ncol = 1) + scale_fill_manual(values = c(LINEA, DAT)) + labs(x = "Medida, con límite en 106", y = NULL) + sin_y
