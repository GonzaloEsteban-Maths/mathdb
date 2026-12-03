<!-- etiquetas: machine learning, aprendizaje supervisado, validación de modelos, regularización, estadística -->

# Validación cruzada, selección de variables y regresión logística

*Octubre 2026 · Docencia Laner · Módulo 1 · [Carpeta en Drive](https://drive.google.com/drive/folders/1oLkf0joNkV5kCkqbDp1PA5hJVbKNZxbx)*

Cómo estimar el error real de un modelo (remuestreo y validación cruzada), cómo simplificarlo (selección de variables y regularización) y cómo comparar modelos (AIC, BIC, log-verosimilitud), puesto en práctica con una regresión logística sobre el dataset de cáncer de mama de scikit-learn.

## Materiales

| Material | Qué es |
|---|---|
| [Remuestreo, selección de variables y regularización](https://drive.google.com/file/d/1ULffgMD12P7CHjOV6VBeJ-Sqh4Jy_j-2/view) | Diapositivas (PDF, 16 págs.) |
| [Cross-validation](https://drive.google.com/file/d/1VafL3c0qn9ZR-N9xwvo-C9qdXzvPnvPK/view) | Apuntes a mano de clase (PDF): PCA, remuestreo, selección y regularización |
| [Tareas de regresión logística](https://drive.google.com/file/d/1fb1wRSVv1cVQ4ZJ_Ek4JuKh_zbbqBJk1/view) | Enunciados (ODT): métricas, log-verosimilitud, PCA y selección de variables |
| [Solución de las tareas](https://drive.google.com/file/d/1B8p9dDzNjFN1WAwy-YhzuIcxTyXujo7z/view) | Script de Python resuelto |
| [Selección de variables](https://drive.google.com/file/d/1NNailG21rfvoYDOYbKCv-Qn62X5PpPzJ/view) | Script de ejemplo con `SelectKBest` y `RFECV` |

## Ideas clave

**Qué remuestreo según el tamaño.** Los umbrales son orientativos:

| Datos | Técnica | Por qué |
|---|---|---|
| Pocos: $n < 1000$ | *Bootstrap* y LOO-CV | Apartar un 20 % dejaría muy pocos datos para aprender |
| Medianos: de 1000 a 10.000 | *Split* train/test + K-fold sobre el train | El test se reserva para la evaluación final |
| Muchos: $n > 10.000$ | Train / validación / test | Un único *hold-out* ya es estable y la CV sale cara |

**Validación cruzada (K-fold).** Se divide el conjunto en $K$ pliegues, se entrena con $K-1$, se valida con el restante y se promedia:

$$\text{CV}_{(K)} = \frac{1}{K}\sum_{k=1}^{K} E_k$$

![Validación cruzada con 5 pliegues: en cada iteración un pliegue distinto hace de test y los otros cuatro de entrenamiento](entradas/validacion-cruzada/kfold.png)

Con $K$ pequeño cada modelo ve pocos datos y la estimación es pesimista (sesgo alto). Con LOO, donde $K = n$, el sesgo es casi nulo, pero los $n$ modelos son casi idénticos y sus errores están muy correlacionados (varianza alta), además de ser caro. **$K = 5$ o $10$** es el compromiso habitual. Con clases desbalanceadas, `StratifiedKFold`; en series temporales, `TimeSeriesSplit`, para no entrenar nunca con el futuro.

**Selección de variables: cuatro enfoques.**

| Método | ¿Usa el modelo? | ¿Hay que dar $k$? | Coste | Python |
|---|---|---|---|---|
| Mejor subconjunto | Sí | No | $2^p$ (inviable) | — |
| Progresivos (*forward*, *backward*) | Sí (*wrapper*) | No con RFECV | $\sim p^2$ | `RFECV`, `SequentialFeatureSelector` |
| Univariante | No (filtro) | Sí | $\sim p$ | `SelectKBest` |
| mRMR | No (filtro) | Sí | $\sim k\,p$ | `mrmr_selection` |

Con 40 columnas, el mejor subconjunto exige $2^{40} \approx 10^{12}$ modelos: a 1 ms por modelo, unos 35 años. El filtro univariante no ve la redundancia (puede elegir dos variables casi iguales); mRMR la corrige eligiendo en cada paso la variable que maximiza

$$I(x_j; y) - \frac{1}{|S|}\sum_{x_s \in S} I(x_j; x_s)$$

es decir, relevancia para $y$ menos redundancia con las ya elegidas.

**Regularización.** Se penaliza el tamaño de los coeficientes para que no se disparen al sobreajustar:

$$\min_\beta\ \text{RSS} + \lambda\,\text{Penalización}(\beta)$$

- **Ridge**, con penalización $\lambda\sum\beta_j^2$, encoge los coeficientes sin llegar a cero; útil con multicolinealidad.
- **Lasso**, con penalización $\lambda\sum|\beta_j|$, lleva coeficientes a cero exacto, así que selecciona variables: su región de restricción es un rombo con esquinas sobre los ejes.
- **Elastic-Net** mezcla ambas y gestiona grupos de variables correlacionadas.

![Interpretación geométrica: las curvas de nivel del error tocan primero una esquina del rombo de Lasso, sobre un eje, y un punto cualquiera del círculo de Ridge](entradas/validacion-cruzada/lasso-ridge.png)

$\lambda$ se elige por validación cruzada, y hay que estandarizar antes. En `LogisticRegression` el parámetro es `C` $= 1/\lambda$: `C` pequeño regulariza mucho (más sesgo, menos varianza) y `C` grande permite sobreajustar.

**Comparar modelos.** La log-verosimilitud siempre mejora al añadir parámetros; AIC y BIC la penalizan:

$$\text{AIC} = 2k - 2\ln L \qquad \text{BIC} = k\ln n - 2\ln L$$

BIC penaliza más que AIC cuando $n > 7$ y elige modelos más sencillos. Solo sirven para comparar modelos ajustados con los mismos datos. En clasificación, la entropía cruzada (`log_loss`) es $-\ln L / n$ evaluada en validación o test. Si dos modelos tienen un error parecido, se elige el más simple.

## Práctica: regresión logística

Sobre `load_breast_cancer` (30 variables, clasificación binaria), las tareas recorren todo lo anterior:

1. Entrenar una regresión logística y entender qué devuelve `predict_proba`.
2. Matriz de confusión, *accuracy*, *precision*, *recall* y F1, y por qué con clases desbalanceadas el *accuracy* engaña.
3. Calcular la log-verosimilitud con `log_loss` y comparar regularización fuerte (`C = 0.01`) y débil (`C = 100`).
4. Reducir dimensión con PCA, seleccionar variables con `SelectKBest` y `RFECV`, y combinar ambas.
5. Avanzado: dibujar la frontera de decisión con dos variables o dos componentes principales.

### Lo aprendido

- **Escalar y seleccionar dentro del *split*.** Si el `StandardScaler`, el PCA o la selección de variables se ajustan con todos los datos antes de separar train y test, el test deja de ser independiente: es una fuga de datos que infla las métricas.
- **El error de entrenamiento no es el de generalización.** Por eso se valida con CV y se reserva el test para el final.
