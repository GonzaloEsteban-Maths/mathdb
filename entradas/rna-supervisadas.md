<!-- etiquetas: machine learning, deep learning, redes neuronales, aprendizaje supervisado, regularización -->

# Redes neuronales supervisadas

*Noviembre 2026 · Docencia Laner · Módulo 2 · [Carpeta en Drive](https://drive.google.com/drive/folders/1yWK0hsGBqF8ZAh2beF0Hdh_jorPCMbNx)*

Cómo se entrena una red neuronal con TensorFlow y Keras (modelo, `compile` y `fit`), cómo se afinan sus hiperparámetros y cómo meter variables categóricas en una red con capas de *embedding*. En el censo Adult, la red llega a un AUC de **0,911**, pero el *gradient boosting* sigue ganando (**0,926**).

## Materiales

| Material | Qué es |
|---|---|
| [RNA supervisadas: TensorFlow y Keras](https://drive.google.com/file/d/1mmy1qFPsEJslg0rIlQdW7U1Kblh2gpvj/view) | Diapositivas (PDF, 36 págs.): modelo, `compile`, `fit`, Boston Housing y afinación |
| [RNA_Supervisadas.ipynb](#rna-supervisadas-keras) | Notebook de la sesión 1 |
| [Ejemplo de regresión](https://drive.google.com/file/d/1VhyH7NVhw18kb4kHtzfsMGDKSh17YPiN/view) y [Keras Tuner](https://drive.google.com/file/d/1vXDo5Zcs0F_tDPMfbYNp3vWI3ZZPzAQq/view) | Scripts de ejemplo |
| [Ejercicios de RNA supervisadas](https://drive.google.com/file/d/1supdb8B_BtyMsx7kXPg_aRLjlvUAmE34/view) | Enunciados (Word), con los datos [Student_Performance.csv](https://drive.google.com/file/d/15iUtEn_uZj3jjBuTKfO-kMAxF8pT0O9H/view) |
| [Capas de preprocesado y *embeddings*](https://drive.google.com/file/d/1sUDTjIMajZbQnO1KPPRrZW4Td-5vo7Kr/view) | Diapositivas (PDF, 17 págs.): variables categóricas en datos tabulares |
| [Embeddings_Tabulares.ipynb](#rna-supervisadas-embeddings) | Notebook de la sesión 2 con el dataset Adult |
| [Ejercicios de *embeddings* tabulares](https://drive.google.com/file/d/11bcoTSJBBkv7llcA-vv561yqGHjHMSDq/view) | Enunciados (Word) |
| [House prices: competición de Kaggle](#rna-supervisadas-house-prices) | Notebook de práctica con datos tabulares mixtos |

## Ideas clave

**Tres bloques.** En Keras, entrenar una red es responder a tres preguntas: qué forma tiene (el **modelo**), cómo se mide y se corrige el error (**`compile`**: optimizador, pérdida y métricas) y con qué datos y durante cuánto tiempo aprende (**`fit`**: épocas, *batch*, validación y *callbacks*). La pérdida es lo que se minimiza; las métricas solo se muestran.

**Qué pasa en cada paso.** Los datos atraviesan la red (*forward*), se compara la predicción con la etiqueta, la retropropagación calcula el gradiente de la pérdida y el optimizador mueve los pesos:

$$w \leftarrow w - \eta\,\frac{\partial L}{\partial w}$$

`fit` es solo este bucle automatizado; escrito a mano con `GradientTape` permite pérdidas propias o entrenar GAN.

![Qué pasa en cada paso de entrenamiento: forward pass, pérdida, backpropagation y actualización de los pesos por el optimizador](entradas/rna-supervisadas/paso-entrenamiento.png)

*De las diapositivas de la sesión 1.*

**La capa de salida depende del problema.**

| Problema | Salida | Activación | Pérdida |
|---|---|---|---|
| Regresión | 1 | `linear` | `mse`, `mae`, `huber` |
| Clasificación binaria | 1 | `sigmoid` | `binary_crossentropy` |
| Multiclase | $n$ clases | `softmax` | `(sparse_)categorical_crossentropy` |

**Sequential o funcional.** `Sequential` apila capas en línea. La API funcional permite ramas, atajos y varias entradas que se unen con `Concatenate`: es la que se usa para mezclar variables de distinto tipo.

**Contra el sobreajuste.** `Dropout`, regularización L1/L2 en los pesos y `EarlyStopping` sobre `val_loss` con `restore_best_weights=True`. En Boston Housing el entrenamiento para en la época 96 de 300 y el mejor modelo es el de la 76 (MAE en test ≈ 3,3, unos 3300 $ de error en el precio).

**Afinar hiperparámetros.** `GridSearchCV` con `scikeras` prueba todas las combinaciones (3 × 2 × 2 valores con 3 *folds* ya son 36 entrenamientos). Keras Tuner busca de forma heurística (Hyperband, bayesiana); el *learning rate* se muestrea en escala logarítmica.

## *Embeddings* para variables categóricas

Una red solo entiende números. Hay tres formas de convertir una categoría:

| Opción | Idea | Problema |
|---|---|---|
| Índice entero | Sales = 1, Tech = 2… | Inventa un orden que no existe |
| *One-hot* | Una columna por categoría | Enorme y disperso con muchas categorías |
| *Embedding* | Un vector denso aprendido | Hay que entrenarlo |

Un `Embedding(n, dim)` es una tabla con un vector de `dim` números por categoría, y esos números son pesos que se aprenden por retropropagación. Regla práctica: $\text{dim} = \min\big(50, \lfloor (n+1)/2 \rfloor\big)$.

Las **capas de preprocesado** (`Normalization`, `StringLookup`, `Discretization`, `Hashing`) se ajustan con `.adapt(train)` y van dentro del modelo: al guardarlo en `.keras`, el escalado y el vocabulario viajan con él y se puede predecir con datos en bruto.

![Arquitectura con una entrada por variable: las numéricas pasan por Normalization y cada categórica por StringLookup y Embedding; todo se une con Concatenate antes de las capas densas](entradas/rna-supervisadas/arquitectura-embeddings.png)

*De las diapositivas de la sesión 2.*

### Resultados en el censo Adult

Clasificación binaria (¿gana más de 50.000 $?), con 48.842 personas, 5 variables numéricas y 5 categóricas.

| Modelo | Parámetros | Accuracy | AUC | Recall |
|---|---|---|---|---|
| *One-hot* | 7884 | 0,856 | 0,911 | 0,63 |
| *Embeddings* | 6444 | 0,858 | 0,911 | 0,62 |
| *Embeddings* + `class_weight` | 6444 | 0,803 | 0,910 | **0,85** |
| *Gradient boosting* | — | **0,873** | **0,926** | 0,66 |

### Lo aprendido

- **Con pocas categorías, *one-hot* y *embeddings* rinden igual.** El *embedding* compensa con miles de categorías (productos, clientes, códigos postales).
- **En datos tabulares, el *gradient boosting* es difícil de batir.** La red gana terreno con muchísimos datos, alta cardinalidad o entradas mixtas (texto o imagen junto a la tabla).
- **`class_weight` cambia precisión por recall.** Con la clase minoritaria pesando 3,18 veces más, el recall sube de 0,62 a 0,85 a costa de más falsos positivos.
- **La red aprende representaciones.** Proyectado con PCA, el *embedding* de la profesión agrupa a directivos, técnicos y profesionales lejos de los servicios y los trabajos manuales, sin que nadie le dijera qué profesiones se parecen.
