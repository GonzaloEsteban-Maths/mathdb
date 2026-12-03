<!-- etiquetas: machine learning, aprendizaje supervisado, interpretabilidad, ensembles -->

# Árboles, *ensembles* e interpretabilidad

*Octubre 2026 · Docencia Laner · Módulo 1 · [Carpeta en Drive](https://drive.google.com/drive/folders/10ng5bdmx6IeS2-AYiyJ_yaCiLHaCq7K0)*

Árboles de decisión (CART), poda, *bagging* y Random Forest y, sobre todo, cómo leer qué variables importan: no hay un único *ranking*, porque MDI, *gain* de XGBoost, permutación y SHAP responden a preguntas distintas. La práctica usa el dataset de crédito alemán (`credit-g`).

## Materiales

| Material | Qué es |
|---|---|
| [Interpretabilidad y *feature importance*](https://drive.google.com/file/d/1hFE7LEhpQC0PxQ53OX4T-airJ7pNhYOJ/view) | Diapositivas (PDF, 19 págs.): qué mide cada importancia en árboles, Random Forest y XGBoost |
| [Árboles de clasificación y regresión (CART)](https://drive.google.com/file/d/1XRIWzXaAA1HAUFZZa9Xtyt96fBxypcxS/view) | Diapositivas de apoyo (PDF, 28 págs.), de D. Gálvez Ruiz (Máster en Matemáticas, Univ. de Sevilla) |
| [Bosques aleatorios (Random Forests)](https://drive.google.com/file/d/18oLsylrkEhzX6asHUxqTdH6yOme3JyJA/view) | Diapositivas de apoyo (PDF, 20 págs.), del mismo autor |
| [Tareas de árboles](https://docs.google.com/document/d/1MuP_YafUFDNlEMkBqwfgWSJQuciR87KAruEAPgSAbC0/edit) | Enunciados (Google Docs): diez tareas, de un árbol base a *pipelines* con SHAP |
| [Arboles_soluciones_actualizado.ipynb](#arboles-ensembles-soluciones) | Notebook con las soluciones |
| [pruning_ccp_alpha.ipynb](#arboles-ensembles-poda) | Notebook: poda por coste-complejidad |
| [Ejemplo CART](https://drive.google.com/file/d/1NLcueNjinNA1C2qoL3pClu1lgxCKKAem/view), [solapamiento](https://drive.google.com/file/d/1OnvMYPBdIaetCfrFK2icxfIQ4q8Xtvyj/view) y [SHAP](https://drive.google.com/file/d/1chWuhcWBJ-GYEutnmyGuMGEx5Q-aXUH3/view) | Scripts de ejemplo (`spambase`, datos simulados y `abalone`) |

## Ideas clave

**CART.** Un árbol parte los datos una y otra vez con preguntas binarias del tipo $x_j \le t$ y acaba en reglas «si… entonces» fáciles de leer. En cada nodo elige la variable y el umbral que más reducen la impureza. Con proporciones $p_k$ de cada clase en el nodo:

$$\text{Gini} = 1 - \sum_k p_k^2 \qquad \text{Entropía} = -\sum_k p_k \log_2 p_k$$

En regresión, la predicción de cada hoja es la media y se usa la suma de cuadrados del error en lugar de la impureza. Ventajas: interpretable, admite variables cualitativas sin crear *dummies*, recoge interacciones solas y no cambia con transformaciones monótonas. Inconvenientes: la optimalidad es de cada corte, no del árbol entero, y es **inestable**: un pequeño cambio en los datos da otro árbol.

**Poda.** Se construye un árbol grande y se recorta por **coste-complejidad**, minimizando $R(T) + \alpha\,|T|$ (error más una penalización por número de hojas). De la secuencia de subárboles se elige el más pequeño cuyo error de validación cruzada no supere el mínimo más una desviación típica (**regla 1-SE**). En `spambase`, así se estima un 86,8 % de acierto. En scikit-learn: `cost_complexity_pruning_path` y `ccp_alpha`.

**Bagging y Random Forest.** El *bagging* entrena $B$ árboles con muestras *bootstrap* y vota (o promedia), lo que reduce la varianza. Random Forest añade azar: en cada nodo solo se prueban $m < p$ variables, por defecto $m \approx \sqrt{p}$ en clasificación y $p/3$ en regresión, y los árboles crecen sin podar. Bajar $m$ descorrelaciona los árboles pero los debilita: es el hiperparámetro clave. Las observaciones que no entran en cada muestra *bootstrap* dan el **error OOB**, una estimación del error de generalización sin conjunto de test.

## Qué mide cada importancia

No hay una única definición de «variable importante». Antes de leer un *ranking* hay que saber qué cantidad se mide, en qué datos y para qué.

| Método | Qué mide | Sirve para |
|---|---|---|
| MDI (`feature_importances_`) | Reducción de impureza ponderada, en entrenamiento | Ver qué variables construyeron los cortes |
| XGBoost `gain` / `total_gain` / `weight` | Mejora media por corte / mejora acumulada / nº de cortes | Lo mismo, en *boosting*; $\text{total\_gain} = \text{weight} \times \text{gain}$ |
| Permutación | Caída de una métrica al desordenar la variable, en test | Medir de qué depende el modelo y comparar familias distintas |
| SHAP, PDP, ICE, ALE | Contribución a cada predicción y forma del efecto | Explicar predicciones, con dirección del efecto |
| *Drop-column* | Rendimiento al quitar la variable y reentrenar | Decidir si se puede eliminar |

**La MDI no tiene signo ni es un porcentaje de la predicción.** Que la edad tenga MDI 0,60 significa que acumula el 60 % de la reducción de impureza, no que explique el 60 % de la predicción ni que quitarla cueste un 60 % de precisión. Y los números de Random Forest y de XGBoost no son comparables entre sí.

![Cálculo de la MDI en un corte: el nodo de 100 clientes con Gini 0,50 se divide en dos hijos y la reducción de impureza ponderada es 0,24](entradas/arboles-ensembles/mdi.png)

*De las diapositivas de interpretabilidad.*

**Ninguna importancia demuestra causa.** Cambiar el código postal de alguien no cambia su salario, aunque ayude a predecirlo. La pregunta causal es $E[Y \mid do(X=1)] - E[Y \mid do(X=0)]$ y necesita experimentos o métodos específicos (A/B, diferencias en diferencias, variables instrumentales, DAG).

**Solapamiento entre clases.** Mide cuánto se parecen las distribuciones de una variable en cada clase, sin entrenar ningún modelo. Para variables continuas es el área común bajo las dos densidades KDE; para discretas o *dummies*, $\sum_v \min\big(p(v \mid \text{good}),\ p(v \mid \text{bad})\big)$. Poco solapamiento: la variable separa bien por sí sola.

## Práctica: crédito alemán

Las tareas avanzan por orden: árbol base, evaluación (matriz de confusión, ROC y AUC), un árbol grande a propósito para calcular importancias, comparación con el árbol podado y con el solapamiento, SHAP, Random Forest y, como avanzado, *clustering* con k-means y *pipelines* con selección de variables y PCA.

La pregunta central de la tarea 6: **¿las variables que mejor separan las clases son las que el árbol considera importantes?** Solo en parte, y entender por qué es el objetivo.

### Lo aprendido

- **Una variable con mucho solapamiento puede tener MDI alta.** Las continuas o con muchos valores ofrecen muchos umbrales y acumulan cortes que solo memorizan ruido. Prueba rápida: una columna de ruido aleatorio recibe MDI mayor que 0 en un árbol sin podar, pero su importancia por permutación en test es casi 0.
- **La raíz no es necesariamente la variable con menos solapamiento.** El árbol elige el mejor corte en ese nodo con un único umbral, no la variable cuyas distribuciones difieren más en conjunto.
- **Las variables correlacionadas se reparten la importancia.** Si se permuta la edad y queda el año de nacimiento, el AUC apenas cambia; eso no significa que se pueda quitar sin más: hay que eliminar, reentrenar y validar.
- **Que las medidas discrepen no es un error.** Cada una responde a una pregunta distinta: el solapamiento habla de los datos; MDI y permutación, del modelo; SHAP, de cada predicción. Explicar por qué discrepan es la interpretación.
