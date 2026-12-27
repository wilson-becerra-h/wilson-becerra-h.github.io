# LABORATORIO DE ANÁLISIS FACTORIAL · código que genera las salidas del atlas
# Ejecuta de arriba abajo, bloque a bloque: cada bloque usa objetos de los anteriores.
# Salidas del laboratorio: psych 2.4.1, lavaan 0.7-2 y EGAnet 2.4.1. La última sección provoca errores a propósito.
library(psych); library(GPArotation); library(lavaan); library(semTools)

# ---- Simular ítems con estructura conocida ----
set.seed(2026)                 # semilla: hace reproducible la simulación
n <- 400                       # tamaño muestral
FG  <- rnorm(n)                # factor general que induce la correlación
cor <- 0.6                     # correlación entre factores
F1 <- sqrt(cor)*FG + sqrt(1-cor)*rnorm(n)
F2 <- sqrt(cor)*FG + sqrt(1-cor)*rnorm(n)
Lambda <- c(0.7, 0.5)
Error  <- c(sqrt(1-Lambda[1]^2), sqrt(1-Lambda[2]^2))
i1 <- Lambda[1]*F1 + Error[1]*rnorm(n)
i2 <- Lambda[1]*F1 + Error[1]*rnorm(n)
i3 <- Lambda[1]*F1 + Error[1]*rnorm(n)
i4 <- Lambda[1]*F1 + Error[1]*rnorm(n)
i5 <- Lambda[1]*F1 + Error[1]*rnorm(n)
i6 <- Lambda[2]*F2 + Error[2]*rnorm(n)
i7 <- Lambda[2]*F2 + Error[2]*rnorm(n)
i8 <- Lambda[2]*F2 + Error[2]*rnorm(n)
i9 <- Lambda[2]*F2 + Error[2]*rnorm(n)
i10 <- Lambda[2]*F2 + Error[2]*rnorm(n)
Datos <- cbind(i1,i2,i3,i4,i5,i6,i7,i8,i9,i10)
rm(cor)
head(Datos)

# ---- Matriz poblacional Σ (teorema fundamental) ----
L <- matrix(c(rep(.7,5),rep(0,5), rep(0,5),rep(.5,5)), ncol=2,
            dimnames=list(paste0("i",1:10), c("F1","F2")))
Phi   <- matrix(c(1,.6,.6,1), 2)
Theta <- diag(c(rep(.51,5), rep(.75,5)))
Sigma <- L %*% Phi %*% t(L) + Theta
round(Sigma, 2)

# ---- Autovalores y determinante ----
R_pearson <- cor(Datos)
autovalores <- eigen(R_pearson, symmetric = TRUE)$values
round(autovalores, 3)
sum(autovalores)
det(R_pearson)

# ---- Tabla de varianza explicada (como SPSS) ----
pct <- autovalores / sum(autovalores) * 100
round(cbind(Autovalor = autovalores, Pct_Varianza = pct,
            Pct_Acumulado = cumsum(pct)), 2)
sum(autovalores > 1)

# ---- Matriz de correlaciones de Pearson ----
round(cor(Datos), 2)

# ---- Descriptivos por ítem ----
describe(Datos)

# ---- Normalidad univariada con contraste ----
t(apply(Datos, 2, function(x) { p <- shapiro.test(x)
  c(W = unname(p$statistic), p = p$p.value) }))

# ---- Normalidad multivariante ----
mardia(Datos)

# ---- Casos atípicos multivariantes ----
D2 <- outlier(Datos, plot = FALSE)
qchisq(0.999, df = ncol(Datos))
which(D2 > qchisq(0.999, df = ncol(Datos)))
round(sort(D2, decreasing = TRUE)[1:5], 2)

# ---- Adecuación muestral ----
KMO(R_pearson)

# ---- Esfericidad de Bartlett ----
cortest.bartlett(R_pearson, n = nrow(Datos))

# ---- Análisis paralelo ----
set.seed(1111)
paralelo <- fa.parallel(Datos, fm = "minres", fa = "both",
                        n.iter = 1000, quant = 0.95, main = "Parallel Analysis Scree Plots")

# ---- Los números detrás del gráfico ----
round(rbind(pc.values = paralelo$pc.values, pc.sim = paralelo$pc.sim,
            fa.values = paralelo$fa.values, fa.sim = paralelo$fa.sim), 3)
c(ncomp = paralelo$ncomp, nfact = paralelo$nfact)

# ---- MAP de Velicer ----
mapa <- VSS(Datos, n = 6, rotate = "none", fm = "minres", plot = FALSE)
round(mapa$map, 4)
which.min(mapa$map)

# ---- Componentes principales (ACP) ----
principal(Datos, nfactors = 2, rotate = "varimax")

# ---- AFE completo (salida estándar) ----
fa(Datos, nfactors = 2, fm = "minres", rotate = "oblimin")

# ---- Máxima verosimilitud + varimax ----
fa(Datos, nfactors = 2, fm = "ml", rotate = "varimax")

# ---- AFE de un factor cuando hay dos ----
fa(Datos, 1)

# ---- Extraer piezas de fa() ----
afe <- fa(Datos, nfactors = 2, fm = "ml", rotate = "oblimin")
print(afe$loadings, cutoff = 0.30)
round(afe$Phi, 3)
round(data.frame(h2 = afe$communality, u2 = afe$uniquenesses, com = afe$complexity), 3)
round(c(rms = afe$rms, TLI = afe$TLI, RMSEA = unname(afe$RMSEA[1]), BIC = afe$BIC), 3)

# ---- Matriz de estructura ----
print(afe$Structure, cutoff = 0)

# ---- La rotación no cambia el ajuste ----
m1 <- fa(Datos, 2, fm = "minres", rotate = "oblimin"); m2 <- fa(Datos, 2, fm = "minres", rotate = "varimax")
m3 <- fa(Datos, 2, fm = "ml", rotate = "oblimin");     m4 <- fa(Datos, 2, fm = "ml", rotate = "varimax")
round(c(minres_oblimin = m1$rms, minres_varimax = m2$rms, ml_oblimin = m3$rms, ml_varimax = m4$rms), 4)
m4$Phi

# ---- AFE con bootstrap (bootEFA) ----
set.seed(1)
b <- fa(Datos, nfactors = 2, n.iter = 200, fm = "minres", rotate = "oblimin")
print(b, digits = 2, short = TRUE)

# ---- Alfa de Cronbach ----
alpha(as.data.frame(Datos))

# ---- Omega con un factor ----
omega(Datos, 1, plot = FALSE)

# ---- Omega con dos factores (bifactor exploratorio) ----
omega(Datos, 2)

# ---- Omega poblacional ----
(5*0.7)^2 / ((5*0.7)^2 + 5*0.51)   # omega poblacional F1
(5*0.5)^2 / ((5*0.5)^2 + 5*0.75)   # omega poblacional F2

# ---- Los tres coeficientes coinciden ----
Cr <- matrix(c(1.00, 0.49, 0.49,
               0.49, 1.00, 0.49,
               0.49, 0.49, 1.00), ncol = 3)
n <- 3; r <- 0.49; l <- 0.7
c(alfa  = n*r/(1+(n-1)*r),
  theta = n/(n-1)*(1 - 1/eigen(Cr)$values[1]),
  omega = (n*l)^2/((n*l)^2 + n*(1-l^2)))

# ---- ACP y AF con la verdad delante ----
set.seed(1111); n <- 5000; peso <- 0.7; err <- sqrt(1 - peso^2)
G <- rnorm(n); D5 <- sapply(1:5, function(j) peso*G + err*rnorm(n)); colnames(D5) <- paste0("i",1:5)
p <- principal(D5, nfactors = 1); f <- fa(D5, nfactors = 1, fm = "ml")
round(cbind(ACP = p$loadings[,1], AF = f$loadings[,1]), 2)
round(rbind(ACP = c(SS = sum(p$loadings^2), Prop = sum(p$loadings^2)/5),
            AF  = c(SS = sum(f$loadings^2), Prop = sum(f$loadings^2)/5),
            Real = c(5*.49, .49)), 2)

# ---- Dicotomizar atenúa las correlaciones ----
cortes <- c(-.8,-.6,-.4,-.2,0,0,.2,.4,.6,.8)
Datosd <- sapply(1:10, function(j) ifelse(Datos[,j] < cortes[j], 0, 1))
colnames(Datosd) <- paste0("i", 1:10, "r")
round(colMeans(Datosd), 2)
round(cor(Datosd)[1:5, 1:5], 2)

# ---- Correlación tetracórica ----
tet <- tetrachoric(Datosd)
round(tet$rho[1:5, 1:5], 2)
round(tet$tau, 2)

# ---- Pesos con Pearson y con tetracórica ----
round(cbind(Pearson = unclass(fa(Datosd, 2)$loadings),
            Tetra   = unclass(fa(Datosd, 2, cor = "tet")$loadings)), 2)

# ---- Omega ordinal ----
omega(Datosd, 2, poly = TRUE, plot = FALSE)$omega.tot
omega(Datosd, 2, plot = FALSE)$omega.tot
omega(Datos, 2, plot = FALSE)$omega.tot

# ---- Del factorial a la TRI ----
tri <- irt.fa(Datosd[,1:5], nfactors = 1, plot = FALSE)
round(cbind(a = tri$irt$discrimination[,1], b = tri$irt$difficulty[[1]]), 2)
plot(tri, type = "ICC")

# ---- Discriminación 1 en métrica factorial ----
a_log <- 1; D <- 1.7
a_ojiva <- a_log / D
c(a_ojiva = a_ojiva, lambda = a_ojiva / sqrt(1 + a_ojiva^2))

# ---- Factores de dificultad (falsos) ----
set.seed(33); n <- 1000; TH <- rnorm(n)
BD <- sapply(1:20, function(j) .6*TH + .8*rnorm(n))
pc <- 1.1; cortes20 <- c(rep(-pc,10), rep(pc,10))
BDdic <- sapply(1:20, function(j) ifelse(BD[,j] <= cortes20[j], 0, 1))
a <- fa.parallel(BDdic, fm = "minres", fa = "pc")
fa.parallel(BD, fm = "minres", fa = "pc", plot = FALSE)$ncomp

# ---- Categorizar en Likert de 5 puntos ----
cortes5 <- c(-Inf, -1.5, -0.5, 0.5, 1.5, Inf)
L5 <- as.data.frame(apply(Datos, 2, function(x) as.numeric(cut(x, breaks = cortes5, labels = 1:5))))
table(L5$i1)
round(prop.table(table(L5$i1))*100, 1)
round(c(continuo = cor(Datos)[1,2], pearson = cor(L5)[1,2],
        policorica = polychoric(L5)$rho[1,2]), 3)

# ---- AFC completo con ML ----
library(lavaan)
modelo3f <- ' visual  =~ x1 + x2 + x3
              textual =~ x4 + x5 + x6
              speed   =~ x7 + x8 + x9 '
datos <- HolzingerSwineford1939
fit3 <- cfa(modelo3f, data = datos)
summary(fit3, standardized = TRUE, fit.measures = TRUE)

# ---- AFC robusto: dos columnas ----
fit3r <- cfa(modelo3f, data = datos, estimator = "MLR")
summary(fit3r, fit.measures = TRUE, estimates = FALSE)

# ---- Solo los índices que quieres ----
round(fitMeasures(fit3, c("chisq","df","pvalue","cfi","tli","rmsea",
      "rmsea.ci.lower","rmsea.ci.upper","srmr","aic","bic")), 3)

# ---- Cargas estandarizadas con IC ----
standardizedSolution(fit3)[1:9, ]

# ---- Parámetros sin estandarizar ----
parameterEstimates(fit3)[c(1:3, 22:24), ]

# ---- Mirar por dentro del modelo ----
lavInspect(fit3, "cor.lv")
round(lavInspect(fit3, "r2"), 3)

# ---- Ajuste local ----
round(residuals(fit3, type = "cor")$cov, 2)

# ---- Índices de modificación ----
modindices(fit3, sort = TRUE, maximum.number = 6)

# ---- Liberar una covarianza de errores ----
fit3b <- cfa(paste(modelo3f, "\n x7 ~~ x8"), data = datos)
anova(fit3, fit3b)

# ---- Comparar modelos anidados ----
fit1 <- cfa(' g =~ x1+x2+x3+x4+x5+x6+x7+x8+x9 ', data = datos)
anova(fit1, fit3)

# ---- Fiabilidad tras un AFC (semTools) ----
library(semTools)
compRelSEM(fit3)
AVE(fit3)

# ---- Invarianza con datos continuos ----
config <- cfa(modelo3f, datos, group = "school")
weak   <- cfa(modelo3f, datos, group = "school", group.equal = "loadings")
strong <- cfa(modelo3f, datos, group = "school", group.equal = c("loadings","intercepts"))
strict <- cfa(modelo3f, datos, group = "school", group.equal = c("loadings","intercepts","residuals"))
lavTestLRT(config, weak, strong, strict)

# ---- ¿Qué igualdad está fallando? ----
ts  <- lavTestScore(strong, epc = TRUE)
uni <- ts$uni[order(-ts$uni$X2), ]
head(uni, 3)

# ---- Traducir .p27. a un ítem ----
pt <- parTable(strong)
pt[pt$plabel %in% c(uni$lhs[1], uni$rhs[1]), c("lhs","op","rhs","group","plabel")]

# ---- Primera liberación ----
strong_p1 <- cfa(modelo3f, datos, group = "school", group.equal = c("loadings","intercepts"),
                 group.partial = c("x3~1"))
lavTestLRT(weak, strong_p1)
ts2 <- lavTestScore(strong_p1); uni2 <- ts2$uni[order(-ts2$uni$X2), ]; head(uni2, 2)
pt2 <- parTable(strong_p1)
pt2[pt2$plabel %in% c(uni2$lhs[1], uni2$rhs[1]), c("lhs","op","rhs","group","plabel")]

# ---- Invarianza escalar parcial ----
strong_p2 <- cfa(modelo3f, datos, group = "school", group.equal = c("loadings","intercepts"),
                 group.partial = c("x3~1", "x7~1"))
lavTestLRT(weak, strong_p2)

# ---- Tabla de índices por nivel ----
modelos <- list(Configural = config, Metrico = weak, Escalar = strong, Escalar_parcial = strong_p2)
tab <- as.data.frame(t(sapply(modelos, fitMeasures, fit.measures = c("chisq","df","cfi","tli","rmsea","srmr"))))
round(tab, 3)

# ---- Medias latentes ----
pe <- parameterEstimates(strong_p2)
pe[pe$op == "~1" & pe$lhs %in% c("visual","textual","speed"), c("lhs","group","est","se","z","pvalue")]

# ---- Frecuencias por categoría y grupo ----
set.seed(77); N <- 600
grupo <- rep(c("hombre","mujer"), c(300, 300))
eta <- rnorm(N, mean = ifelse(grupo == "mujer", .3, 0))
lam <- c(.8,.75,.7,.7,.65,.6)
Y <- sapply(1:6, function(j) lam[j]*eta + sqrt(1-lam[j]^2)*rnorm(N))
Y[grupo=="mujer",4] <- Y[grupo=="mujer",4] + .6      # Q4: intercepto distinto en mujeres
ord <- as.data.frame(apply(Y, 2, function(y) as.numeric(cut(y, c(-Inf,-.8,.1,1,Inf)))))
names(ord) <- paste0("Q", 1:6); ord$gender <- grupo
items <- paste0("Q", 1:6)
lapply(split(ord[, items], ord$gender), function(x) sapply(x, table))

# ---- Policórica con lavaan ----
round(unclass(lavCor(ord[, items], ordered = items)), 2)

# ---- AFC ordinal con WLSMV ----
scs_model <- ' F =~ Q1 + Q2 + Q3 + Q4 + Q5 + Q6 '
fit_total <- cfa(scs_model, data = ord, ordered = items, estimator = "WLSMV")
summary(fit_total, fit.measures = TRUE, standardized = TRUE)

# ---- Invarianza ordinal (theta, 5 pasos) ----
mg <- function(restr = character(0), parcial = character(0)) {
  cfa(scs_model, data = ord, group = "gender", ordered = items,
      estimator = "WLSMV", parameterization = "theta",
      group.equal = restr, group.partial = parcial) }
conf <- mg()
umbr <- mg("thresholds")
metr <- mg(c("thresholds","loadings"))
esc  <- mg(c("thresholds","loadings","intercepts"))
estr <- mg(c("thresholds","loadings","intercepts","residuals"))
lavTestLRT(conf, umbr, metr, esc, estr)

# ---- ΔCFI, ΔRMSEA y ΔSRMR ----
modelos <- list(Configural = conf, Umbrales = umbr, Metrico = metr, Escalar = esc, Estricto = estr)
tab <- as.data.frame(t(sapply(modelos, fitMeasures,
       fit.measures = c("chisq.scaled","df.scaled","cfi.scaled","rmsea.scaled","srmr"))))
tab$dCFI <- c(NA, diff(tab$cfi.scaled)); tab$dRMSEA <- c(NA, diff(tab$rmsea.scaled)); tab$dSRMR <- c(NA, diff(tab$srmr))
round(tab, 3)

# ---- Del umbral señalado al intercepto ----
ts <- lavTestScore(esc); uni <- ts$uni[order(-ts$uni$X2), ]; head(uni, 3)
pt <- parTable(esc); pt[pt$plabel %in% c(uni$lhs[1], uni$rhs[1]), c("lhs","op","rhs","group","plabel")]
esc_p <- mg(c("thresholds","loadings","intercepts"), parcial = "Q4~1")
lavTestLRT(metr, esc_p)
round(fitMeasures(esc_p, c("chisq.scaled","df.scaled","cfi.scaled","rmsea.scaled","srmr")), 3)

# ---- Un general + factores de grupo ----
bif <- ' visual  =~ x1 + x2 + x3
         textual =~ x4 + x5 + x6
         speed   =~ x7 + x8 + x9
         g =~ x1 + x2 + x3 + x4 + x5 + x6 + x7 + x8 + x9 '
fitb <- cfa(bif, datos, orthogonal = TRUE, std.lv = TRUE)
round(fitMeasures(fitb, c("chisq","df","pvalue","cfi","rmsea","srmr")), 3)

# ---- Modelo jerárquico (segundo orden) ----
jer <- paste(modelo3f, "\n general =~ visual + textual + speed")
fitj <- cfa(jer, datos)
round(rbind(corr = fitMeasures(fit3, c("chisq","df","cfi","rmsea")),
            jerarquico = fitMeasures(fitj, c("chisq","df","cfi","rmsea"))), 3)

# ==== AMPLIACIÓN: nuevas fichas del atlas y exámenes 5 a 7 ====
# Necesita además: install.packages(c("EGAnet", "simstandard"))
library(EGAnet); library(simstandard)

# ---- De las correlaciones a los pesos (método de la tríada) ----
R3 <- matrix(c(1, .646, .638,
               .646, 1, .642,
               .638, .642, 1), 3, dimnames = list(paste0("X",1:3), paste0("X",1:3)))
h2 <- c(X1 = R3[1,2]*R3[1,3]/R3[2,3],
        X2 = R3[1,2]*R3[2,3]/R3[1,3],
        X3 = R3[1,3]*R3[2,3]/R3[1,2])
round(rbind(h2 = h2, lambda = sqrt(h2)), 3)
c(autovalor = sum(h2), prop = sum(h2)/3)
round(sqrt(h2) %*% t(sqrt(h2)), 3)      # matriz reproducida

# ---- Residuos y SRMR a mano ----
S <- cor(HolzingerSwineford1939[, paste0("x", 1:4)])
l <- c(.6, .4, .5, .6); Rep <- l %*% t(l); diag(Rep) <- 1
Res <- S - Rep
round(Res, 3)
round(sqrt(mean(Res[lower.tri(Res)]^2)), 3)

# ---- Primer vistazo a una base ----
d <- HolzingerSwineford1939
dim(d)
names(d)
table(d$school)
round(tapply(d$x1, d$school, mean), 2)
sum(is.na(d$grade))

# ---- Recodificar en R ----
x <- c(1, 0, 4, 5, 2, NA, 3)
x[x == 0] <- NA                      # 0 = no contesta
6 - x                                # invertir un ítem 1-5
cut(c(-2, -.5, 0, .7, 2.4), c(-Inf, -1, 0, 1, Inf), labels = 1:4)
ifelse(c(.2, .8, .5) > .5, 1, 0)

# ---- Fabricar efecto suelo y techo ----
set.seed(5); z <- rnorm(2000)
der <- as.numeric(cut(z, c(-Inf, 0.60, 1.20, 1.75, 2.30, Inf), labels = 1:5))
izq <- as.numeric(cut(z, c(-Inf, -2.30, -1.75, -1.20, -0.60, Inf), labels = 1:5))
round(prop.table(rbind(derecha = table(der), izquierda = table(izq)), 1) * 100, 1)
psych::describe(cbind(der, izq))[, c("mean", "sd", "skew", "kurtosis")]

# ---- GLB: mayor cota inferior ----
R12 <- cor(HolzingerSwineford1939[, paste0("x", 4:6)])
a <- psych::alpha(R12)$total$std.alpha
g <- psych::glb.fa(R12)$glb
round(c(alfa = a, glb = g), 3)

# ---- Simular desde sintaxis lavaan ----
model <- '
 f1 =~ 0.7*X1 + 0.6*X2 + 0.5*X3 + 0.4*X4
 f2 =~ 0.8*X5 + 0.7*X6 + 0.6*X7 + 0.5*X8
 f3 =~ 0.7*X9 + 0.6*X10 + 0.5*X11 + 0.4*X12
 f1 ~~ 0.7*f2
 f1 ~~ 0.2*f3
 f2 ~~ 0.2*f3 '
set.seed(1234)
data_sim <- sim_standardized(model, n = 500)
df <- as.data.frame(data_sim[paste0("X", 1:12)])
breaks <- c(-Inf, -1.5, -1, -0.5, 0.5, 1, 1.5, Inf)
df <- data.frame(apply(df, 2, function(x) as.numeric(cut(x, breaks = breaks, labels = 1:7))))
head(df, 4)

# ---- Análisis gráfico exploratorio ----
ega <- EGA(df, algorithm = "fast_greedy", plot.EGA = FALSE)
ega
plot(ega)

# ---- Dónde falla cada paralelo ----
set.seed(1)
fa.parallel(df, fa = "pc", sim = FALSE, quant = 0.95, plot = FALSE)$ncomp   # PA-PCA, percentil 95
fa.parallel(df, fa = "fa", sim = FALSE, plot = FALSE)$nfact                 # PA-PAF

# ---- Estabilidad de la estructura ----
b <- bootEGA(df, seed = 1234, algorithm = "fast_greedy", iter = 200, ncores = 2,
             plot.itemStability = FALSE, plot.typicalStructure = FALSE, verbose = FALSE)
b$frequency
round(b$stability$item.stability$item.stability$empirical.dimensions, 2)
round(b$stability$dimension.stability$structural.consistency, 2)

# ---- Confirmar la estructura ----
cfa_model <- '
F1 =~ X1 + X2 + X3 + X4
F2 =~ X5 + X6 + X7 + X8
F3 =~ X9 + X10 + X11 + X12 '
fitR <- cfa(cfa_model, data = df)
round(fitMeasures(fitR, c("chisq","df","pvalue","cfi","tli","rmsea",
      "rmsea.ci.lower","rmsea.ci.upper","srmr")), 2)

# ---- Carga cruzada: con y sin ----
m3 <- '
f1 =~ 0.7*X1 + 0.6*X2 + 0.5*X3 + 0.7*X4
f2 =~ 0.8*X5 + 0.7*X6 + 0.6*X7 + 0.55*X8
f1 =~ 0.5*X8
f1 ~~ 0.2*f2 '
set.seed(3456)
dx <- as.data.frame(sim_standardized(m3, n = 500)[paste0("X", 1:8)])
dx <- data.frame(apply(dx, 2, function(x) as.numeric(cut(x, breaks = breaks, labels = 1:7))))
sin <- cfa(' F1 =~ X1+X2+X3+X4
             F2 =~ X5+X6+X7+X8 ', dx)
con <- cfa(' F1 =~ X1+X2+X3+X4+X8
             F2 =~ X5+X6+X7+X8 ', dx)
round(sapply(list(sin = sin, con = con), fitMeasures, c("chisq","df","cfi","tli","rmsea","srmr")), 3)
modindices(sin, sort = TRUE, maximum.number = 3)

# ---- Ω con un modelo de segundo orden ----
set.seed(9)
mb <- '
g  =~ .6*Y1+.6*Y2+.6*Y3+.6*Y4+.6*Y5+.6*Y6+.6*Y7+.6*Y8+.6*Y9+.6*Y10+.6*Y11+.6*Y12
s1 =~ .45*Y1+.45*Y2+.45*Y3+.45*Y4
s2 =~ .45*Y5+.45*Y6+.45*Y7+.45*Y8
s3 =~ .45*Y9+.45*Y10+.45*Y11+.45*Y12 '
db <- as.data.frame(sim_standardized(mb, n = 700)[paste0("Y", 1:12)])
ob <- psych::omega(db, 3, plot = FALSE)
round(c(omega_h = ob$omega_h, omega_t = ob$omega.tot, ECV = unname(ob$ECV)), 2)

# ---- El mismo modelo con cuatro estimadores ----
set.seed(21); n <- 400; F <- rnorm(n)
X <- sapply(c(.8,.7,.7,.6,.6,.5), function(l) l*F + sqrt(1-l^2)*rnorm(n))
o4 <- as.data.frame(apply(X, 2, function(v) as.numeric(cut(v, c(-Inf, .3, 1, 1.6, Inf)))))
names(o4) <- paste0("a", 1:6); m6 <- ' F =~ a1+a2+a3+a4+a5+a6 '; it <- names(o4)
ML    <- cfa(m6, o4)
MLR   <- cfa(m6, o4, estimator = "MLR")
WLSMV <- cfa(m6, o4, ordered = it, estimator = "WLSMV")
ULSMV <- cfa(m6, o4, ordered = it, estimator = "ULSMV")
L <- sapply(list(ML = ML, MLR = MLR, WLSMV = WLSMV, ULSMV = ULSMV),
            function(f) standardizedSolution(f)$est.std[1:6])
rownames(L) <- it; round(cbind(real = c(.8,.7,.7,.6,.6,.5), L), 2)

# ---- Datos perdidos: listwise o FIML ----
dm <- HolzingerSwineford1939[, paste0("x", 1:9)]; set.seed(3)
dm[cbind(sample(301, 60), sample(9, 60, TRUE))] <- NA
m3f <- ' visual =~ x1+x2+x3
 textual =~ x4+x5+x6
 speed =~ x7+x8+x9 '
lista <- cfa(m3f, dm, estimator = "MLR")
fiml  <- cfa(m3f, dm, estimator = "MLR", missing = "ML")
c(listwise = lavInspect(lista, "nobs"), FIML = lavInspect(fiml, "nobs"))
round(rbind(listwise = standardizedSolution(lista)$est.std[1:6],
            FIML = standardizedSolution(fiml)$est.std[1:6]), 2)

# ---- Puntuaciones factoriales ----
fs <- lavPredict(cfa(m3f, HolzingerSwineford1939))
round(head(fs, 3), 2)
round(cor(fs), 2)

# ---- Invarianza con semTools moderno ----
suppressWarnings(suppressMessages({
c0 <- measEq.syntax(m3f, data = HolzingerSwineford1939, group = "school", ID.fac = "std.lv", return.fit = TRUE)
c1 <- measEq.syntax(m3f, data = HolzingerSwineford1939, group = "school", ID.fac = "std.lv",
                    group.equal = "loadings", return.fit = TRUE)
c2 <- measEq.syntax(m3f, data = HolzingerSwineford1939, group = "school", ID.fac = "std.lv",
                    group.equal = c("loadings","intercepts"), return.fit = TRUE) }))
lavTestLRT(c0, c1, c2)

# ---- Por qué no se restan χ² escalados ----
r3 <- cfa(m3f, HolzingerSwineford1939, estimator = "MLR")
r1 <- cfa(' g =~ x1+x2+x3+x4+x5+x6+x7+x8+x9 ', HolzingerSwineford1939, estimator = "MLR")
x <- c(fitMeasures(r1, "chisq.scaled") - fitMeasures(r3, "chisq.scaled"))
round(c(resta_directa = unname(x)), 2)
lavTestLRT(r3, r1)

# ---- Potencia por simulación ----
potencia <- function(N, reps = 200) { set.seed(1)
  ok <- replicate(reps, { G <- rnorm(N)
    D <- as.data.frame(sapply(c(.7,.6,.5,.3), function(l) l*G + sqrt(1-l^2)*rnorm(N)))
    f <- suppressWarnings(cfa(' F =~ V1+V2+V3+V4 ', D, std.lv = TRUE))
    parameterEstimates(f)$pvalue[4] < .05 })
  mean(ok, na.rm = TRUE) }
sapply(c(`N=50` = 50, `N=100` = 100, `N=200` = 200, `N=400` = 400), potencia)

# ---- Examen 5 · datos dicotómicos ----
set.seed(808); n <- 600; TH <- rnorm(n)
la <- c(.8,.75,.7,.65,.6,.7,.55,.6,.65,.3); ta <- c(-1.3,-1.1,-1,-.9,-.8,.8,.9,1,1.1,1.3)
Z <- sapply(1:10, function(j) as.numeric(la[j]*TH + sqrt(1-la[j]^2)*rnorm(n) > ta[j]))
colnames(Z) <- paste0("c", 1:10); Z <- as.data.frame(Z)
round(colMeans(Z), 2)
set.seed(8); fa.parallel(Z, plot = FALSE)$fa.values |> round(2)
set.seed(8); fa.parallel(Z, cor = "tet", plot = FALSE)$fa.values |> round(2)

# ---- Examen 5 · factores de dificultad ----
f2p <- fa(Z, 2); print(round(unclass(f2p$loadings), 2)); round(f2p$Phi[1,2], 2)
tt <- tetrachoric(Z)$rho; f1t <- fa(tt, 1, n.obs = 600)
round(cbind(pearson = fa(Z, 1)$loadings[,1], tetra = f1t$loadings[,1]), 2)
round(c(rms = f1t$rms, prop_var = mean(f1t$communality)), 3)

# ---- Examen 5 · curvas TRI ----
tr <- irt.fa(Z, 1, plot = FALSE)
round(cbind(a = tr$irt$discrimination[,1], b = tr$irt$difficulty[[1]]), 2)
plot(tr, type = "ICC")

# ---- Examen 5 · AFC ----
u <- cfa(paste("H =~", paste(names(Z), collapse = " + ")), Z, ordered = names(Z))
round(fitMeasures(u, c("chisq.scaled","df.scaled","pvalue.scaled","cfi.scaled","tli.scaled","rmsea.scaled","srmr")), 3)
compRelSEM(u)

# ---- Examen 6 · EGA ----
mt <- '
g =~ .5*b1+.5*b2+.5*b3+.5*b4+.5*b5+.5*b6+.5*b7+.5*b8+.5*b9+.5*b10+.5*b11+.5*b12
s1 =~ .5*b1+.55*b2+.5*b3+.45*b4+.35*b9
s2 =~ .5*b5+.5*b6+.55*b7+.5*b8
s3 =~ .4*b9+.5*b10+.55*b11+.5*b12 '
set.seed(909); D <- as.data.frame(sim_standardized(mt, n = 540)[paste0("b", 1:12)])
D <- as.data.frame(lapply(D, function(x) as.numeric(cut(x, c(-Inf,-1.2,-.4,.4,1.2,Inf))))); ib <- names(D)
P <- function(i) paste0("b", i, collapse = "+")
A <- cfa(paste("f1=~",P(1:4),"\n f2=~",P(5:8),"\n f3=~",P(9:12)), D, ordered = ib)
B <- cfa(paste("f1=~",P(c(1:4,9)),"\n f2=~",P(5:8),"\n f3=~",P(9:12)), D, ordered = ib)
C <- cfa(paste("g=~",P(1:12),"\n f1=~",P(1:4),"\n f2=~",P(5:8),"\n f3=~",P(9:12)), D, ordered = ib, orthogonal = TRUE, std.lv = TRUE)
q <- c("chisq.scaled","df.scaled","cfi.scaled","tli.scaled","rmsea.scaled","srmr")
round(sapply(list(A_corr = A, B_cruce = B, C_bifactor = C), fitMeasures, q), 3)
round(fitMeasures(A, c("chisq","cfi","tli","rmsea")), 3)
modindices(A, sort = TRUE, maximum.number = 4)[, c("lhs","op","rhs","mi","epc","sepc.all")]
lavTestLRT(A, B)
round(unclass(lavInspect(A, "cor.lv")), 2); round(unclass(lavInspect(B, "cor.lv")), 2)

# ---- Examen 6 · tres modelos ----
s <- standardizedSolution(B); s[s$op == "=~", c("lhs","rhs","est.std","ci.lower","ci.upper")] |> print(digits = 2)
sc <- standardizedSolution(C); LL <- sc[sc$op == "=~", ]; lg <- LL$est.std[LL$lhs == "g"]; ls <- LL$est.std[LL$lhs != "g"]
round(rbind(g = lg, grupo = ls), 2)
sumg <- sum(lg)^2; sums <- sum(tapply(ls, rep(1:3, each = 4), sum)^2); e <- sum(1 - lg^2 - ls^2)
round(c(omega_t = (sumg+sums)/(sumg+sums+e), omega_h = sumg/(sumg+sums+e), ECV = sum(lg^2)/sum(lg^2+ls^2)), 3)
round(unlist(AVE(B)), 2)

# ---- Examen 6 · gráfico ----
e9 <- EGA(D, corr = "cor_auto", algorithm = "fast_greedy", plot.EGA = FALSE); e9$n.dim; e9$wc
plot(e9)

# ---- Examen 6 · estabilidad ----
b9 <- bootEGA(D, corr = "cor_auto", seed = 1, algorithm = "fast_greedy", type = "resampling", iter = 200, ncores = 2,
              plot.itemStability = FALSE, plot.typicalStructure = FALSE, verbose = FALSE)
b9$frequency
round(b9$stability$item.stability$item.stability$empirical.dimensions, 2)

# ---- Examen 7 · invarianza con MLR ----
set.seed(1010); gg <- rep(c("presencial","online"), c(230, 150)); n <- 380
E <- matrix(rnorm(n*2), n) %*% chol(matrix(c(1,.45,.45,1), 2)); E[gg=="online",1] <- E[gg=="online",1] - .35
l <- c(.75,.7,.65,.7,.75,.65,.7,.7); W <- sapply(1:8, function(j) l[j]*E[,1+(j>4)] + sqrt(1-l[j]^2)*as.vector(scale(rexp(n)))*ifelse(j %% 2, 1, 1))
W[gg=="online",4] <- W[gg=="online",4] + .5
W <- as.data.frame(W * 2 + 10); names(W) <- paste0("v", 1:8); W$modo <- gg
psych::describe(W[,1:8])[, c("n","mean","sd","skew","kurtosis")]
mm <- psych::mardia(W[,1:8], plot = FALSE); c(b1p = mm$b1p, p.skew = mm$p.skew, b2p = mm$b2p, p.kurt = mm$p.kurt)
M <- ' MO =~ v1+v2+v3+v4
 ES =~ v5+v6+v7+v8 '
fML <- cfa(M, W); fR <- cfa(M, W, estimator = "MLR")
round(cbind(ML = fitMeasures(fML, c("chisq","df","pvalue","cfi","rmsea","srmr")),
            MLR = fitMeasures(fR, c("chisq.scaled","df","pvalue.scaled","cfi.robust","rmsea.robust","srmr"))), 3)

# ---- Examen 7 · localizar ----
h <- function(e = character(0), p = character(0)) cfa(M, W, group = "modo", estimator = "MLR", meanstructure = TRUE, group.equal = e, group.partial = p)
conf <- h(); metr <- h("loadings"); esc <- h(c("loadings","intercepts")); estr <- h(c("loadings","intercepts","residuals"))
lavTestLRT(conf, metr, esc, estr)
t10 <- t(sapply(list(Configural = conf, Metrico = metr, Escalar = esc, Estricto = estr), fitMeasures, c("chisq.scaled","df","cfi.robust","rmsea.robust","srmr")))
round(cbind(t10, dCFI = c(NA, diff(t10[,3])), dRMSEA = c(NA, diff(t10[,4]))), 3)
ts <- lavTestScore(esc); uni <- ts$uni[order(-ts$uni$X2), ]; head(uni, 3)
pt <- parTable(esc); pt[pt$plabel %in% c(uni$lhs[1], uni$rhs[1]), c("lhs","op","rhs","group","plabel")]

# ---- Examen 7 · parcial ----
esc_p <- h(c("loadings","intercepts"), "v4~1"); lavTestLRT(metr, esc_p)
estr_p <- h(c("loadings","intercepts","residuals"), "v4~1"); lavTestLRT(esc_p, estr_p)
round(sapply(list(esc_p = esc_p, estr_p = estr_p), fitMeasures, c("chisq.scaled","df","cfi.robust","rmsea.robust","srmr")), 3)
pe <- parameterEstimates(estr_p); pe[pe$op == "~1" & pe$lhs %in% c("MO","ES"), c("lhs","group","est","se","z","pvalue")]
lavInspect(estr_p, "group.label")

# ==== ERRORES A PROPÓSITO: ejecútalos uno a uno ====

# ---- Modelo no identificado ----
# (error o aviso provocado a propósito)
f2 <- cfa(' F =~ x1 + x2 ', data = datos)

# ---- missing observed variables ----
# (error o aviso provocado a propósito)
f <- cfa(' F =~ x1 + x2 + x33 ', data = datos)

# ---- Modelo saturado ----
# (error o aviso provocado a propósito)
fs <- cfa(' F =~ x1 + x2 + x3 ', data = datos)
round(fitMeasures(fs, c("chisq","df","cfi","rmsea","srmr")), 3)

# ---- ML no disponible con ordinales ----
# (error o aviso provocado a propósito)
f <- cfa(scs_model, data = ord, ordered = items, estimator = "ML")

# ---- Varianza negativa ----
# (error o aviso provocado a propósito)
set.seed(9); g <- rnorm(60)
hw <- data.frame(a = .95*g+.2*rnorm(60), b = .4*g+.9*rnorm(60), c = .5*g+.85*rnorm(60))
hw <- cbind(hw, d = .3*g+.95*rnorm(60))
f <- cfa(' F =~ a + b + c + d ', data = hw)
round(standardizedSolution(f)[1:4, 4], 2)

# ---- Una alternativa que nadie eligió en un grupo ----
# (error o aviso provocado a propósito)
o2 <- ord; o2$Q6[o2$gender == "mujer" & o2$Q6 == 1] <- 2
f <- cfa(scs_model, data = o2, group = "gender", ordered = items)

# ---- Sin verosimilitud no hay AIC ----
# (error o aviso provocado a propósito)
AIC(fit_total)
