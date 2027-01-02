set.seed(1)
d = do.call(rbind, lapply(c(.5, 1.5, 5), function(s) { b = rnorm(60000, 0, s); rbind(data.frame(s, q = "En log odds", v = b[abs(b) < 12]), data.frame(s, q = "En probabilidad", v = plogis(b))) }))
pan = function(q, x, br, bw) ggplot(d[d$q == q, ], aes(v)) + geom_histogram(aes(y = after_stat(density)), binwidth = bw, boundary = 0, fill = PRE, alpha = .7) +
  facet_wrap(~paste("Desviación", s), ncol = 1, scales = "free_y") + scale_x_continuous(breaks = br) + labs(x = x, y = NULL, title = q) + sin_y
pan("En log odds", "β₀", c(-10, 0, 10), .5) + pan("En probabilidad", "θ", c(0, .5, 1), .04)
