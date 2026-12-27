# Laboratorio lavaan: código de los módulos (lavaan 0.7-4)
# Wilson Becerra · https://wilson-becerra-h.github.io
library(lavaan)
stopifnot(packageVersion("lavaan") >= "0.7.4")

# 1. AFC clásico -------------------------------------------------------------
m <- '
  visual  =~ x1 + x2 + x3
  textual =~ x4 + x5 + x6
  speed   =~ x7 + x8 + x9
'
d   <- HolzingerSwineford1939
fit <- cfa(m, data = d)
summary(fit, fit_measures = TRUE, standardized = TRUE)
lavResiduals(fit)
modindices(fit, sort = TRUE, maximum_number = 5)
lavInspect(fit, "est")

# 2. Estimador robusto y datos perdidos --------------------------------------
summary(cfa(m, data = d, estimator = "MLR"), fit_measures = TRUE)
set.seed(2)
dm <- d
dm$x1[sample(301, 60)] <- NA
dm$x5[sample(301, 60)] <- NA
fitMeasures(cfa(m, dm), c("chisq", "df", "cfi", "rmsea"))
fitMeasures(cfa(m, dm, missing = "ml"), c("chisq", "df", "cfi", "rmsea"))

# 3. Invarianza y alineamiento -----------------------------------------------
f1 <- cfa(m, d, group = "school")
f2 <- cfa(m, d, group = "school", group_equal = "loadings")
f3 <- cfa(m, d, group = "school", group_equal = c("loadings", "intercepts"))
lavTestLRT(f1, f2, f3)
lavTestScore(f3)
fa <- cfa(m, d, group = "school", std_lv = TRUE, alignment = "fixed")
lavTestAlignment(fa)

# 4. SEM, efectos y SAM ------------------------------------------------------
pd <- '
  ind60 =~ x1 + x2 + x3
  dem60 =~ y1 + y2 + y3 + y4
  dem65 =~ y5 + y6 + y7 + y8
  dem60 ~ ind60
  dem65 ~ ind60 + dem60
  y1 ~~ y5
  y2 ~~ y4 + y6
  y3 ~~ y7
  y4 ~~ y8
  y6 ~~ y8
'
fpd <- sem(pd, data = PoliticalDemocracy)
summary(fpd, fit_measures = TRUE, standardized = TRUE)
lavEffects(fpd)
summary(sam(pd, data = PoliticalDemocracy,
            mm_list = list(ind = "ind60", dem = c("dem60", "dem65"))))

# 5. Mediación (datos simulados) ---------------------------------------------
set.seed(1234)
X <- rnorm(100); M <- .5 * X + rnorm(100); Y <- .7 * M + rnorm(100)
med <- '
  M ~ a*X
  Y ~ b*M + c*X
  indirecto := a*b
  total     := c + a*b
'
parameterEstimates(sem(med, data.frame(X, M, Y), se_def = "mc"))

# 6. Crecimiento con índices -------------------------------------------------
summary(growth('
  i =~ 1*t[k in 1:4]
  s =~ (k-1)*t[k in 1:4]
', data = Demo.growth))

# 7. Ordinales ---------------------------------------------------------------
items <- paste0("x", 1:9)
do <- d
do[items] <- lapply(do[items], function(v)
  cut(v, c(-Inf, quantile(v, c(.3, .7)), Inf), labels = FALSE))
summary(cfa(m, data = do, ordered = TRUE), fit_measures = TRUE)

# 8. Dos niveles -------------------------------------------------------------
f2l <- sem('
  level: 1
    fw =~ y1 + y2 + y3
    fw ~ x1 + x2 + x3
  level: 2
    fb =~ y1 + y2 + y3
    fb ~ w1 + w2
', data = Demo.twolevel, cluster = "cluster")
summary(f2l, fit_measures = TRUE)

# 9. AFE ---------------------------------------------------------------------
summary(efa(d[, items], nfactors = 1:3))

# 10. Simulación (sube ndat a 1000 en un estudio real) -----------------------
pop <- '
  f1 =~ 0.8*y1 + 0.7*y2 + 0.6*y3
  f2 =~ 0.8*y4 + 0.7*y5 + 0.6*y6
  f2 ~ 0.4*f1
'
mod <- '
  f1 =~ y1 + y2 + y3
  f2 =~ y4 + y5 + y6
  f2 ~ b*f1
'
summary(lavSimulate(mod, pop_model = pop, sample_nobs = 200, ndat = 50, iseed = 1))
