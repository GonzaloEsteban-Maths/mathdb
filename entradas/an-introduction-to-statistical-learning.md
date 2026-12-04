<!-- etiquetas: machine learning, aprendizaje supervisado, aprendizaje no supervisado, validación de modelos, regularización, estadística -->

# An Introduction to Statistical Learning (Python)

*Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani y Jonathan Taylor · With Applications in Python · Springer Texts in Statistics, 2023 · ISBN 978-3-031-38747-0 (eBook) · [Mi ejemplar en Drive](https://drive.google.com/file/d/19ARi0wcPP9txDnFy39e1KdNIi45mQObC/view) (privado) · [Web del libro](https://www.statlearning.com/), con el PDF gratuito de los autores*

<img src="entradas/an-introduction-to-statistical-learning/portada.jpg" alt="Portada de An Introduction to Statistical Learning with Applications in Python, de James, Witten, Hastie, Tibshirani y Taylor" width="220">

## Resumen

La introducción de referencia al *machine learning* desde la estadística, conocida como **ISLP**. Es la versión en Python de *ISLR* (2013, 2.ª ed. 2021), que a su vez nació como una versión accesible de *The Elements of Statistical Learning*: menos demostraciones y más aplicación. Pensado para estudiantes de últimos cursos o de máster, da para un curso de dos semestres.

Cada capítulo, desde el 2, termina con un **laboratorio en Python** que aplica los métodos a conjuntos de datos reales con `numpy`, `pandas`, `statsmodels`, `scikit-learn`, PyTorch (con `pytorch_lightning`) y el paquete `ISLP` de los propios autores.

- **Fundamentos (caps. 2-5).** Qué es estimar $f$, compromiso sesgo-varianza, regresión lineal, clasificación (logística, LDA, QDA, *naive Bayes*, KNN, modelos lineales generalizados) y remuestreo: validación cruzada y *bootstrap*.
- **Más allá del modelo lineal (caps. 6-9).** Selección de variables, *ridge* y *lasso*, PCR y PLS, *splines* y GAM, árboles y *ensembles* (*bagging*, *random forests*, *boosting*, BART) y máquinas de vectores soporte.
- **Temas modernos (caps. 10-13).** *Deep learning* (redes densas, convolucionales y recurrentes, doble descenso), análisis de supervivencia, aprendizaje no supervisado (PCA, completado de matrices, *clustering*) y contrastes múltiples.

## Ideas clave

**No hay almuerzo gratis.** Ningún método es el mejor en todos los conjuntos de datos: el que gana en uno pierde en otro parecido. Por eso el libro presenta muchos métodos y dedica tanto espacio a decidir cuál funciona en cada caso.

**Sesgo y varianza.** El error de test esperado en un punto $x_0$ se descompone en tres sumandos no negativos:

$$E\big(y_0 - \hat f(x_0)\big)^2 = \operatorname{Var}\big(\hat f(x_0)\big) + \big[\operatorname{Sesgo}\big(\hat f(x_0)\big)\big]^2 + \operatorname{Var}(\varepsilon)$$

Los métodos más flexibles reducen el sesgo y aumentan la varianza, de ahí la curva en U del error de test frente a la flexibilidad. El error nunca baja de $\operatorname{Var}(\varepsilon)$, el error irreducible.

**El lasso selecciona variables.** *Ridge* penaliza $\lambda\sum\beta_j^2$ y encoge todos los coeficientes, pero ninguno llega a cero. El *lasso* cambia la penalización por $\lambda\sum|\beta_j|$, y con $\lambda$ suficientemente grande anula algunos coeficientes: hace a la vez regularización y selección, y da modelos más fáciles de interpretar.

**Promediar reduce la varianza.** La media de $n$ observaciones independientes de varianza $\sigma^2$ tiene varianza $\sigma^2/n$. El *bagging* lo aprovecha con los árboles, que tienen mucha varianza: ajusta un árbol a cada una de $B$ muestras *bootstrap* y promedia, $\hat f_{\text{bag}}(x) = \frac1B\sum_b \hat f^{*b}(x)$.

**Doble descenso.** Interpolar los datos de entrenamiento suele ser mala idea, pero no siempre. Con 20 puntos de $Y = \sin X + \varepsilon$ y *splines* naturales de $d$ grados de libertad, el ajuste con $d = 20$ interpola y oscila mucho; con $d = 42$ u 80, eligiendo la solución de norma mínima, el error de test vuelve a bajar. Esto ayuda a explicar por qué las redes neuronales muy sobreparametrizadas generalizan bien.

**Controlar los falsos descubrimientos.** Al contrastar $m$ hipótesis a la vez, el procedimiento de Benjamini-Hochberg ordena los *p*-valores, toma $L = \max\{j : p_{(j)} < qj/m\}$ y rechaza las hipótesis con $p_j \le p_{(L)}$. Así garantiza que la proporción esperada de falsos positivos entre los rechazos (FDR) no pasa de $q$.

## Índice

<details><summary>1 · Introduction (p. 1)</summary>

Panorama del aprendizaje estadístico, breve historia, notación y conjuntos de datos del libro.
</details>

<details><summary>2 · Statistical Learning (p. 15)</summary>

Qué es el aprendizaje estadístico · Predicción frente a inferencia · Métodos paramétricos y no paramétricos · Precisión frente a interpretabilidad · Supervisado y no supervisado · Regresión y clasificación · Calidad del ajuste y MSE · Compromiso sesgo-varianza · Clasificador de Bayes y KNN · Lab: introducción a Python (NumPy, gráficos, indexado, carga de datos)
</details>

<details><summary>3 · Linear Regression (p. 69)</summary>

Regresión lineal simple y múltiple · Precisión de los coeficientes y del modelo · Predictores cualitativos · Interacciones y términos no lineales · Problemas habituales (no linealidad, heterocedasticidad, atípicos, colinealidad) · Comparación con KNN · Lab con `statsmodels`
</details>

<details><summary>4 · Classification (p. 135)</summary>

Por qué no regresión lineal · Regresión logística simple, múltiple y multinomial · Modelos generativos: LDA, QDA y *naive Bayes* · Comparación analítica y empírica · Modelos lineales generalizados: regresión de Poisson con los datos *Bikeshare* · Lab: logística, LDA, QDA, *naive Bayes* y KNN
</details>

<details><summary>5 · Resampling Methods (p. 201)</summary>

Conjunto de validación · Validación cruzada dejando uno fuera (LOOCV) · *k-fold* · Sesgo y varianza de la validación cruzada · Validación cruzada en clasificación · *Bootstrap* · Lab
</details>

<details><summary>6 · Linear Model Selection and Regularization (p. 229)</summary>

Mejor subconjunto y selección por pasos · Elegir el modelo óptimo ($C_p$, AIC, BIC, $R^2$ ajustado) · *Ridge* y *lasso* · Elegir $\lambda$ · Regresión por componentes principales (PCR) y mínimos cuadrados parciales (PLS) · Alta dimensión · Lab
</details>

<details><summary>7 · Moving Beyond Linearity (p. 289)</summary>

Regresión polinómica · Funciones escalón · Funciones base · *Splines* de regresión y nudos · *Splines* de suavizado · Regresión local · Modelos aditivos generalizados (GAM) · Lab
</details>

<details><summary>8 · Tree-Based Methods (p. 331)</summary>

Árboles de regresión y clasificación · Árboles frente a modelos lineales · *Bagging* · *Random forests* · *Boosting* · Árboles aditivos bayesianos (BART) · Resumen de *ensembles* · Lab
</details>

<details><summary>9 · Support Vector Machines (p. 367)</summary>

Clasificador de margen máximo · Clasificador de vectores soporte · SVM con núcleos · Más de dos clases · Relación con la regresión logística · Lab
</details>

<details><summary>10 · Deep Learning (p. 399)</summary>

Redes de una capa y multicapa · Redes convolucionales · Clasificación de documentos · Redes recurrentes · Cuándo usar *deep learning* · Ajuste: retropropagación, regularización, *dropout* · Interpolación y doble descenso · Lab con PyTorch
</details>

<details><summary>11 · Survival Analysis and Censored Data (p. 469)</summary>

Tiempos de supervivencia y censura · Curva de Kaplan-Meier · Test *log-rank* · Modelo de riesgos proporcionales de Cox · Cox con penalización · Otros temas · Lab
</details>

<details><summary>12 · Unsupervised Learning (p. 503)</summary>

El reto del aprendizaje no supervisado · Análisis de componentes principales · Valores perdidos y completado de matrices · *K-means* y *clustering* jerárquico · Lab
</details>

<details><summary>13 · Multiple Testing (p. 557)</summary>

Repaso de contrastes de hipótesis · El problema de los contrastes múltiples · Tasa de error por familia (Bonferroni, Holm) · Tasa de falsos descubrimientos y Benjamini-Hochberg · *p*-valores y FDR por remuestreo · Lab
</details>
