<!-- notebook -->
# Notebook: RNA_Supervisadas

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1bMm4QZ2QY_izQA0re0TASDuqnoEIa_7q)*

## Redes Neuronales Artificiales supervisadas con `TensorFlow` y `Keras`

Para entrenar una red neuronal siempre seguimos el mismo flujo:

1. **Datos**: limpieza, codificación, escalado y separación en train / validación / test.
2. **Modelo**: definimos la arquitectura (capas, neuronas, activaciones).
3. **`compile`**: elegimos el optimizador, la función de pérdida y las métricas.
4. **`fit`**: entrenamos el modelo con los datos (épocas, tamaño de batch, callbacks).
5. **`evaluate` / `predict`**: comprobamos el modelo con datos que no ha visto.
6. **`save`**: guardamos el modelo para reutilizarlo.

En cada paso de entrenamiento ocurre lo siguiente: los datos atraviesan la red (*forward pass*), se calcula la **pérdida** comparando la predicción con la etiqueta real, se calculan los **gradientes** (*backpropagation*) y el **optimizador** actualiza los pesos.

```python
import pandas as pd
import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from tensorflow.keras import Input, Model, regularizers, initializers, constraints
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import (EarlyStopping, ReduceLROnPlateau, ModelCheckpoint,
                                        TensorBoard, LearningRateScheduler, CSVLogger)

print("TensorFlow:", tf.__version__)
```

```text
TensorFlow: 2.21.0
```

Dentro de las estructuras de TensorFlow podemos diferenciar 3 grupos:

1. **El modelo**: en esta parte definimos la arquitectura de la red neuronal. Al estar trabajando con problemas supervisados y sencillos usaremos la arquitectura secuencial. Algunos tipos de arquitecturas son:

  * **Sequential**: la información siempre viaja hacia delante dentro de la red neuronal; además, las salidas de las neuronas no pueden saltarse capas ni dividirse.

  * **Functional**: los datos también viajan siempre hacia delante, pero pueden bifurcarse, concatenarse o tomar atajos a capas más adelantadas dentro de la arquitectura.

2. **La forma de compilar el entrenamiento (`compile`)**: aquí ajustamos las opciones del entrenamiento: optimizador, función de pérdida (sobre la que se calculan las derivadas) y métricas.

3. **El entrenamiento en sí (`fit`)**: aquí le pasamos los datos al modelo y elegimos el número de épocas y el tamaño de los batches. Para modelos que usan un `compile` estándar se hace con la función `fit`.

## Model

**Al estar trabajando con modelos de clasificación y regresión, en principio solamente usaremos el `Sequential` y sus capas.** Empecemos definiendo un modelo.

Si alguien se siente valiente puede probar otro tipo de arquitecturas, pero no verá mejorado el desempeño del modelo por usar arquitecturas más complejas, ya que estas se usan principalmente en procesamiento de lenguaje natural (NLP), en procesamiento de imágenes y en redes convolucionales (CNN).

```python
from tensorflow.keras.layers import (
    Input, Dense, Dropout, Flatten, Reshape,
    Conv2D, MaxPooling2D, AveragePooling2D, GlobalMaxPooling2D, GlobalAveragePooling2D,
    Conv1D, MaxPooling1D, AveragePooling1D, GlobalMaxPooling1D, GlobalAveragePooling1D,
    Conv3D, MaxPooling3D, AveragePooling3D, GlobalMaxPooling3D, GlobalAveragePooling3D,
    LSTM, GRU, SimpleRNN, Bidirectional,
    Embedding,
    BatchNormalization, LayerNormalization,
    Activation, LeakyReLU,
    GaussianNoise, GaussianDropout, AlphaDropout
)
```

#### Tipos de capas que podemos añadir a una RNA supervisada

```python
# Construcción del modelo
model = Sequential()

# Entrada explícita: 64 variables. Ojo: la forma es una tupla -> (64,)
model.add(Input(shape=(64,)))

# -------------------------------
# CAPAS DENSAS (TOTALMENTE CONECTADAS)
# -------------------------------
model.add(Dense(128, activation="relu"))
model.add(Dense(64))                 # sin activación (activation="linear" por defecto)
model.add(Activation("sigmoid"))     # activación como capa separada

# -------------------------------
# NORMALIZACIÓN
# -------------------------------
model.add(BatchNormalization())      # suele usarse en visión por computador
model.add(LayerNormalization())      # suele usarse en RNN y Transformers

# -------------------------------
# DROPOUT Y RUIDO
# -------------------------------
model.add(Dropout(0.5))
model.add(GaussianNoise(0.1))
model.add(GaussianDropout(0.3))
model.add(AlphaDropout(0.2))

# -------------------------------
# SALIDA FINAL
# -------------------------------
model.add(Dense(10, activation="softmax"))  # Ejemplo: 10 clases

# Mostrar resumen
model.summary()
```

```text
Model: "sequential"
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━┓
┃ Layer (type)                    ┃ Output Shape           ┃       Param # ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━┩
│ dense (Dense)                   │ (None, 128)            │         8,320 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_1 (Dense)                 │ (None, 64)             │         8,256 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ activation (Activation)         │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ batch_normalization             │ (None, 64)             │           256 │
│ (BatchNormalization)            │                        │               │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ layer_normalization             │ (None, 64)             │           128 │
│ (LayerNormalization)            │                        │               │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dropout (Dropout)               │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ gaussian_noise (GaussianNoise)  │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ gaussian_dropout                │ (None, 64)             │             0 │
│ (GaussianDropout)               │                        │               │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ alpha_dropout (AlphaDropout)    │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_2 (Dense)                 │ (None, 10)             │           650 │
└─────────────────────────────────┴────────────────────────┴───────────────┘
 Total params: 17,610 (68.79 KB)
 Trainable params: 17,482 (68.29 KB)
 Non-trainable params: 128 (512.00 B)
```

#### Ejemplos de atributos para una capa densa.

```python
# Ejemplo de capa Dense con todos los atributos
dense_layer = Dense(
    units=64,                                          # Número de neuronas (obligatorio)
    activation="relu",                                 # Función de activación
    use_bias=True,                                     # Si incluye término de sesgo (bias)
    kernel_initializer=initializers.GlorotUniform(),   # Inicialización de pesos
    bias_initializer=initializers.Zeros(),             # Inicialización de bias
    kernel_regularizer=regularizers.l2(0.01),          # Regularización de los pesos
    bias_regularizer=regularizers.l1(0.01),            # Regularización de los bias
    activity_regularizer=regularizers.l1_l2(l1=0.01, l2=0.01),  # Regularización de la salida
    kernel_constraint=constraints.MaxNorm(max_value=2.0),       # Restricción sobre pesos
    bias_constraint=constraints.NonNeg(),              # Restricción sobre bias
    name="dense_completa",                             # Nombre de la capa
    dtype="float32",                                   # Tipo de datos
    trainable=True                                     # Si los pesos se actualizan durante el entrenamiento
)
```

#### ¿Qué activación pongo en la capa de salida?

| Problema | Neuronas de salida | Activación | Pérdida típica |
|---|---|---|---|
| Regresión | 1 (o *k* valores) | `linear` | `mse`, `mae` |
| Clasificación binaria | 1 | `sigmoid` | `binary_crossentropy` |
| Multiclase (etiquetas one-hot) | nº de clases | `softmax` | `categorical_crossentropy` |
| Multiclase (etiquetas enteras) | nº de clases | `softmax` | `sparse_categorical_crossentropy` |

#### Ejemplo de modelo de clasificación en 10 clases

```python
# Supongamos que tenemos 20 variables de entrada (features)
model = Sequential([
    Input(shape=(20,)),               # 20 features de entrada
    Dense(64, activation="relu"),     # Capa oculta 1
    Dropout(0.3),                     # Regularización para evitar sobreajuste
    Dense(32, activation="relu"),     # Capa oculta 2
    Dropout(0.3),
    Dense(10, activation="softmax")   # Salida para 10 clases
])
model.summary()
```

```text
Model: "sequential_1"
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━┓
┃ Layer (type)                    ┃ Output Shape           ┃       Param # ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━┩
│ dense_3 (Dense)                 │ (None, 64)             │         1,344 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dropout_1 (Dropout)             │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_4 (Dense)                 │ (None, 32)             │         2,080 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dropout_2 (Dropout)             │ (None, 32)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_5 (Dense)                 │ (None, 10)             │           330 │
└─────────────────────────────────┴────────────────────────┴───────────────┘
 Total params: 3,754 (14.66 KB)
 Trainable params: 3,754 (14.66 KB)
 Non-trainable params: 0 (0.00 B)
```

#### Ejemplo de regresión.

```python
# Supongamos que tenemos 20 variables de entrada (features)
model = Sequential([
    Input(shape=(20,)),
    Dense(64,
          activation="relu",
          kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4)),  # Capa oculta 1 regularizada
    Dropout(0.3),
    Dense(32,
          activation="relu",
          kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4)),  # Capa oculta 2 regularizada
    Dense(1, activation="linear")    # Salida con activación lineal (regresión)
])
model.summary()
```

```text
Model: "sequential_2"
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━┓
┃ Layer (type)                    ┃ Output Shape           ┃       Param # ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━┩
│ dense_6 (Dense)                 │ (None, 64)             │         1,344 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dropout_3 (Dropout)             │ (None, 64)             │             0 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_7 (Dense)                 │ (None, 32)             │         2,080 │
├─────────────────────────────────┼────────────────────────┼───────────────┤
│ dense_8 (Dense)                 │ (None, 1)              │            33 │
└─────────────────────────────────┴────────────────────────┴───────────────┘
 Total params: 3,457 (13.50 KB)
 Trainable params: 3,457 (13.50 KB)
 Non-trainable params: 0 (0.00 B)
```

* `activation="linear"` → la salida es un valor continuo, típico en regresión.
* `regularizers.l1_l2(l1, l2)` → penaliza pesos grandes:
  * **L1** fomenta *sparsity* (muchos pesos a 0).
  * **L2** evita que los pesos crezcan demasiado.
* Los valores `1e-5` (L1) y `1e-4` (L2) son comunes como punto de partida.

#### Ejemplo de arquitectura funcional.

```python
from tensorflow.keras.layers import Concatenate

# Entrada tabular
inputs = Input(shape=(20,), name="features")

x = Dense(
    64, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="trunk_dense"
)(inputs)
x = Dropout(0.3, name="trunk_dropout")(x)

# Rama A
branch_a = Dense(
    64, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="branch_a_dense1"
)(x)
branch_a = Dense(
    32, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="branch_a_dense2"
)(branch_a)

# Rama B más estrecha + dropout
branch_b = Dense(
    32, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="branch_b_dense1"
)(x)
branch_b = Dropout(0.2, name="branch_b_dropout")(branch_b)
branch_b = Dense(
    16, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="branch_b_dense2"
)(branch_b)

# Concatenación de ramas
merged = Concatenate(name="concat_branches")([branch_a, branch_b])

# Capa de fusión
fused = Dense(
    32, activation="relu",
    kernel_regularizer=regularizers.l1_l2(l1=1e-5, l2=1e-4),
    name="fusion_dense"
)(merged)

# Salida de regresión (activación lineal)
outputs = Dense(1, activation="linear", name="target")(fused)

model = Model(inputs=inputs, outputs=outputs, name="regression_branched_concat")
model.summary()
```

```text
Model: "regression_branched_concat"
┏━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┓
┃ Layer (type)        ┃ Output Shape      ┃    Param # ┃ Connected to      ┃
┡━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━┩
│ features            │ (None, 20)        │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ trunk_dense (Dense) │ (None, 64)        │      1,344 │ features[0][0]    │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ trunk_dropout       │ (None, 64)        │          0 │ trunk_dense[0][0] │
│ (Dropout)           │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ branch_b_dense1     │ (None, 32)        │      2,080 │ trunk_dropout[0]… │
│ (Dense)             │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ branch_a_dense1     │ (None, 64)        │      4,160 │ trunk_dropout[0]… │
│ (Dense)             │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ branch_b_dropout    │ (None, 32)        │          0 │ branch_b_dense1[… │
│ (Dropout)           │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ branch_a_dense2     │ (None, 32)        │      2,080 │ branch_a_dense1[… │
│ (Dense)             │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ branch_b_dense2     │ (None, 16)        │        528 │ branch_b_dropout… │
│ (Dense)             │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ concat_branches     │ (None, 48)        │          0 │ branch_a_dense2[… │
│ (Concatenate)       │                   │            │ branch_b_dense2[… │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ fusion_dense        │ (None, 32)        │      1,568 │ concat_branches[… │
│ (Dense)             │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ target (Dense)      │ (None, 1)         │         33 │ fusion_dense[0][… │
└─────────────────────┴───────────────────┴────────────┴───────────────────┘
 Total params: 11,793 (46.07 KB)
 Trainable params: 11,793 (46.07 KB)
 Non-trainable params: 0 (0.00 B)
```

#### Diagrama de la red funcional.

```python
from tensorflow.keras.utils import plot_model

# Guardar diagrama del modelo en archivo PNG (en Colab ya están instalados pydot y graphviz)
plot_model(model, to_file="modelo_bifurcado.png",
           show_shapes=True, show_layer_names=True, dpi=100)
```

![Salida de la celda 19](entradas/rna-supervisadas/keras/celda19-1.png)

## Datos de ejemplo

Para poder ejecutar las celdas de `compile` y `fit` necesitamos datos. Generamos un problema de regresión sintético con 20 variables (las mismas que espera el modelo funcional anterior) y lo separamos en entrenamiento, validación y test.

```python
rng = np.random.default_rng(42)
X_all = rng.normal(size=(2000, 20)).astype("float32")
coef = rng.normal(size=(20,))
y_all = (X_all @ coef + 0.5 * np.sin(X_all[:, 0]) + rng.normal(scale=0.3, size=2000)).astype("float32")

X_train, X_test, y_train, y_test = train_test_split(X_all, y_all, test_size=0.2, random_state=42)
X_train, X_val, y_train, y_val = train_test_split(X_train, y_train, test_size=0.2, random_state=42)

print(X_train.shape, X_val.shape, X_test.shape)
```

## Compile

```python
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.losses import MeanSquaredError
from tensorflow.keras.metrics import MeanAbsoluteError, RootMeanSquaredError, MeanAbsolutePercentageError

model.compile(
    optimizer=Adam(
        learning_rate=1e-3,
        beta_1=0.9,
        beta_2=0.999,
        epsilon=1e-7,
        amsgrad=False,
        # Otros argumentos disponibles en Keras 3:
        # weight_decay=None, use_ema=False, ema_momentum=0.99
    ),
    loss=MeanSquaredError(name="mse"),
    metrics=[
        MeanAbsoluteError(name="mae"),
        RootMeanSquaredError(name="rmse"),
        MeanAbsolutePercentageError(name="mape")
    ],
    loss_weights=None,                            # (multi-salida) dict o lista
    weighted_metrics=[RootMeanSquaredError(name="wrmse")],  # solo se ponderan si pasamos sample_weight en fit
    run_eagerly=False,                            # True para depurar con Python puro
    steps_per_execution=1,                        # >1 reduce overhead en entrenamiento
    jit_compile=False                             # True para compilar con XLA (si está disponible)
)
```

#### Optimizadores

| Optimizador | Atributos principales | Ventajas | Inconvenientes | Usos típicos |
|-------------|-----------------------|----------|----------------|--------------|
| **SGD** (Stochastic Gradient Descent) | `learning_rate`, `momentum`, `nesterov` | Simple, estable, buen control con *momentum* | Lento en convergencia, sensible al LR | Redes clásicas, visión por computador, casos donde se quiere más control fino |
| **Adam** (Adaptive Moment Estimation) | `learning_rate`, `beta_1`, `beta_2`, `epsilon`, `amsgrad` | Muy usado, converge rápido, robusto | Puede sobreajustar, menos estable en algunos problemas | Opción por defecto en la mayoría de tareas (visión, NLP, tabulares) |
| **RMSprop** | `learning_rate`, `rho`, `epsilon`, `momentum` | Bueno en secuencias, ajusta LR automáticamente | Sensible a hiperparámetros | RNNs, LSTM, problemas de series temporales |
| **Adagrad** | `learning_rate`, `initial_accumulator_value`, `epsilon` | Ajusta LR por parámetro, bueno con datos dispersos (*sparse*) | El LR decrece demasiado → se detiene el aprendizaje | Procesamiento de texto, embeddings, NLP clásico |
| **Adadelta** | `learning_rate`, `rho`, `epsilon` | Variante de Adagrad que evita el LR decreciente | Menos popular que Adam/RMSprop | NLP, problemas con *sparse data* |
| **Adamax** | `learning_rate`, `beta_1`, `beta_2`, `epsilon` | Variante estable de Adam (norma infinito) | Menos eficiente que Adam en general | Modelos muy grandes con gradientes poco estables |
| **Nadam** (Nesterov + Adam) | `learning_rate`, `beta_1`, `beta_2`, `epsilon` | Combina momentum de Nesterov + Adam, puede converger más rápido | Algo más costoso de entrenar | Redes profundas en visión y NLP |
| **FTRL** (Follow The Regularized Leader) | `learning_rate`, `learning_rate_power`, `l1_regularization_strength`, `l2_regularization_strength` | Muy bueno con regularización fuerte y datos dispersos | Poco usado fuera de contextos específicos | Modelos lineales grandes, regresión logística, problemas con millones de features |

## Fit

Los **callbacks** son funciones que Keras ejecuta durante el entrenamiento: parar antes de tiempo, guardar el mejor modelo, ajustar el *learning rate*, registrar métricas, etc.

> **Nota (Keras 3):** `fit` ya no acepta `max_queue_size`, `workers` ni `use_multiprocessing`. Si se los pasamos da error. Para cargar datos en paralelo se usa `tf.data.Dataset` (con `.prefetch()`), o bien un `keras.utils.PyDataset`, que es donde ahora se configuran `workers` y `use_multiprocessing`.

```python
# Callbacks habituales
callbacks = [
    EarlyStopping(monitor="val_loss", patience=10, restore_best_weights=True),
    ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=5, min_lr=1e-6),
    ModelCheckpoint("best_model.keras", monitor="val_loss", save_best_only=True),
    TensorBoard(log_dir="logs"),
    CSVLogger("training_log.csv"),
    # LearningRateScheduler cambia el LR en cada época. No conviene combinarlo con
    # ReduceLROnPlateau porque los dos modifican el mismo LR. Ejemplo:
    # LearningRateScheduler(lambda epoch, lr: lr if epoch < 5 else lr * 0.9),
]

# --- .fit con todos los argumentos prácticos ---
history = model.fit(
    x=X_train,                      # datos (o tf.data.Dataset / generador)
    y=y_train,                      # etiquetas (None si usas un Dataset que ya las contiene)
    batch_size=32,                  # tamaño de lote (ignorado si usas Dataset)
    epochs=100,                     # nº de épocas
    verbose=1,                      # 0, 1, 2 o "auto"
    callbacks=callbacks,            # lista de callbacks
    validation_split=0.0,           # fracción del train para validación (solo arrays)
    validation_data=(X_val, y_val), # o bien validation_split (no usar ambos a la vez)
    shuffle=True,                   # barajar cada época
    initial_epoch=0,                # arrancar desde una época > 0
    steps_per_epoch=None,           # fíjalo si x es un generador/Dataset sin tamaño conocido
    validation_steps=None,          # ídem para validación
    validation_batch_size=None,     # por defecto usa batch_size
    validation_freq=1,              # validar cada N épocas
)
```

```python
# fit devuelve un objeto History con las métricas de cada época
import matplotlib.pyplot as plt

plt.plot(history.history["loss"], label="train")
plt.plot(history.history["val_loss"], label="validación")
plt.xlabel("Época"); plt.ylabel("MSE"); plt.legend(); plt.title("Curvas de aprendizaje")
plt.show()

print(model.evaluate(X_test, y_test, verbose=0, return_dict=True))
```

### Ejemplo de aprendizaje personalizado.

Esto es lo que hacen `compile` + `fit` por debajo: para cada época y cada batch se hace el *forward pass*, se calcula la pérdida, se calculan los gradientes con `GradientTape` y el optimizador actualiza los pesos.

```python
import tensorflow as tf
from tensorflow.keras import Model, Input
from tensorflow.keras.layers import Dense
import numpy as np

# --- 1. Datos sintéticos ---
X = np.random.rand(1000, 5).astype(np.float32)   # 1000 muestras, 5 features
y = (2*X[:,0] - 3*X[:,1] + 0.5*X[:,2] + np.random.randn(1000)*0.1).astype(np.float32)
y = y.reshape(-1, 1)

# --- 2. Modelo sencillo ---
inputs = Input(shape=(5,))
outputs = Dense(1, activation="linear")(inputs)
model = Model(inputs, outputs)

# --- 3. Definir pérdida y optimizador ---
loss_fn = tf.keras.losses.MeanSquaredError()
optimizer = tf.keras.optimizers.Adam(learning_rate=0.01)

# --- 4. Entrenamiento manual ---
epochs = 5
batch_size = 32

dataset = tf.data.Dataset.from_tensor_slices((X, y)).batch(batch_size)

for epoch in range(epochs):
    print(f"\nEpoch {epoch+1}/{epochs}")
    for step, (x_batch, y_batch) in enumerate(dataset):
        with tf.GradientTape() as tape:
            # Forward pass
            predictions = model(x_batch, training=True)
            loss = loss_fn(y_batch, predictions)

        # Backpropagation: calcular gradientes
        grads = tape.gradient(loss, model.trainable_weights)

        # Actualizar pesos
        optimizer.apply_gradients(zip(grads, model.trainable_weights))

        if step % 50 == 0:
            print(f"Step {step}, Loss: {loss.numpy():.4f}")
```

## Ejemplo completo + guardar el modelo

```python
import tensorflow as tf
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense, Dropout, Normalization
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint
from tensorflow.keras.datasets import boston_housing

(X_train, y_train), (X_test, y_test) = boston_housing.load_data()

n_features = X_train.shape[1]

# Usamos la normalización de Keras (aprende media y desviación SOLO con train)
norm = Normalization()
norm.adapt(X_train)

inputs = Input(shape=(n_features,), name="features")
x = norm(inputs)
x = Dense(64, activation="relu", name="dense_64")(x)
x = Dropout(0.2, name="dropout_02")(x)
x = Dense(32, activation="relu", name="dense_32")(x)
outputs = Dense(1, activation="linear", name="price")(x)

model = Model(inputs, outputs, name="boston_mlp_regressor")

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
    loss="mse",
    metrics=[tf.keras.metrics.MeanAbsoluteError(name="mae"),
             tf.keras.metrics.RootMeanSquaredError(name="rmse")]
)

callbacks = [
    EarlyStopping(monitor="val_loss", patience=20, restore_best_weights=True),
    ModelCheckpoint("boston_mlp_best.keras", monitor="val_loss", save_best_only=True)
]

history = model.fit(
    X_train, y_train,
    epochs=300,
    batch_size=32,
    validation_split=0.2,
    callbacks=callbacks,
    verbose=1
)

# Evaluación en test (return_dict=True devuelve {'loss': ..., 'mae': ..., 'rmse': ...})
test_metrics = model.evaluate(X_test, y_test, verbose=0, return_dict=True)
print(test_metrics)

# La mejor época es la de menor val_loss (funciona aunque EarlyStopping no llegue a parar)
best_epoch = int(np.argmin(history.history["val_loss"])) + 1
print(f"El mejor modelo está en la época: {best_epoch}")

model.save("boston_mlp_final.keras")
print("Modelo final guardado en: boston_mlp_final.keras")
print("Mejor modelo (por val_loss) guardado en: boston_mlp_best.keras")
```

```python
# Cargar el modelo guardado y predecir
from tensorflow.keras.models import load_model

modelo_cargado = load_model("boston_mlp_best.keras")
print(modelo_cargado.predict(X_test[:5], verbose=0).ravel())
print(y_test[:5])
```

## Afinación de hiperparámetros + pipelines

Con `scikeras` podemos envolver un modelo de Keras para usarlo como un estimador de scikit-learn y meterlo en un `Pipeline` con `GridSearchCV`.

> **Ojo con el coste:** `GridSearchCV` prueba **todas** las combinaciones en cada fold. Con la rejilla de abajo son 3 × 2 × 2 = 12 combinaciones × 3 folds = 36 entrenamientos.

```python
!pip install -q scikeras
```

```python
from scikeras.wrappers import KerasRegressor
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Input, Dense
from tensorflow.keras.optimizers import Adam
from sklearn.preprocessing import MinMaxScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import GridSearchCV

def build_model(n1=10, learning_rate=0.001):
    model = Sequential([
        Input(shape=(X_train.shape[1],)),
        Dense(n1, activation="relu"),
        Dense(1, activation="linear")
    ])
    optimizer = Adam(learning_rate=learning_rate)
    model.compile(optimizer=optimizer, loss="mean_squared_error")
    return model

regressor = KerasRegressor(
    model=build_model,
    epochs=100,
    batch_size=16,
    verbose=0
)

pipeline = Pipeline([
    ("scaler", MinMaxScaler()),
    ("regressor", regressor)
])

param_grid = {
    # hiperparámetros del modelo Keras (coinciden con los args de build_model)
    "regressor__model__n1": [32, 64, 128],
    "regressor__model__learning_rate": [1e-3, 3e-3],
    # hiperparámetros de entrenamiento
    "regressor__batch_size": [16, 32]
}

grid = GridSearchCV(
    estimator=pipeline,
    param_grid=param_grid,
    scoring="neg_mean_squared_error",
    cv=3,
    n_jobs=1          # Keras no se lleva bien con varios procesos en Colab
)

# Usamos los datos de Boston Housing del ejemplo anterior
grid.fit(X_train, y_train)

print("Mejores params:", grid.best_params_)
print("Mejor score (neg MSE):", grid.best_score_)
best_model = grid.best_estimator_  # pipeline ya ajustado

from sklearn.metrics import mean_squared_error
print("MSE en test:", mean_squared_error(y_test, best_model.predict(X_test)))
```

De esta forma buscamos los mejores hiperparámetros sin ningún tipo de heurística. Si queremos que la búsqueda de hiperparámetros se haga de forma heurística, tenemos que hacerlo con el afinador de Keras (**Keras Tuner**).

Tipos de hiperparámetro:

| Método | Para | Ejemplo |
|---|---|---|
| `hp.Int` | enteros | nº de capas, neuronas |
| `hp.Float` | reales (escala lineal o `sampling="log"`) | learning rate, dropout, L1/L2 |
| `hp.Choice` | lista de opciones | activación, optimizador, batch size |
| `hp.Boolean` | sí / no | usar dropout en una capa |

```python
!pip install -q keras_tuner
```

```python
import tensorflow as tf
import numpy as np
import keras_tuner as kt
from tensorflow.keras import Input, Model
from tensorflow.keras.layers import Dense, Dropout, Normalization
from tensorflow.keras import regularizers
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau

from tensorflow.keras.datasets import boston_housing
(X_train, y_train), (X_test, y_test) = boston_housing.load_data()
n_features = X_train.shape[1]

# Normalizador (aprende en train)
normalizer = Normalization()
normalizer.adapt(X_train)


class RegresionHyperModel(kt.HyperModel):
    # build: arquitectura + compile con hiperparámetros
    def build(self, hp):
        inputs = Input(shape=(n_features,), name="features")
        x = normalizer(inputs)

        # nº de capas ocultas
        n_hidden = hp.Int("n_hidden", min_value=1, max_value=3, step=1)

        for i in range(n_hidden):
            units = hp.Int(f"units_{i}", min_value=32, max_value=256, step=32)
            activation = hp.Choice(f"act_{i}", values=["relu", "gelu", "tanh"])
            l1 = hp.Float(f"l1_{i}", 1e-7, 1e-3, sampling="log")
            l2 = hp.Float(f"l2_{i}", 1e-7, 1e-3, sampling="log")

            x = Dense(units,
                      activation=activation,
                      kernel_regularizer=regularizers.l1_l2(l1=l1, l2=l2),
                      name=f"dense_{i}")(x)

            # Dropout opcional por capa
            if hp.Boolean(f"use_dropout_{i}", default=False):
                rate = hp.Float(f"dropout_{i}", 0.0, 0.5, step=0.05, default=0.2)
                x = Dropout(rate, name=f"dropout_{i}")(x)

        outputs = Dense(1, activation="linear", name="target")(x)
        model = Model(inputs, outputs, name="regression_tuned")

        # ==== Optimizador y LR ====
        opt_name = hp.Choice("optimizer", ["adam", "rmsprop", "sgd"])
        lr = hp.Float("learning_rate", 1e-5, 1e-2, sampling="log", default=1e-3)

        if opt_name == "adam":
            optimizer = tf.keras.optimizers.Adam(learning_rate=lr)
        elif opt_name == "rmsprop":
            optimizer = tf.keras.optimizers.RMSprop(learning_rate=lr)
        else:
            momentum = hp.Float("sgd_momentum", 0.0, 0.95, step=0.05, default=0.9)
            optimizer = tf.keras.optimizers.SGD(learning_rate=lr, momentum=momentum, nesterov=True)

        model.compile(
            optimizer=optimizer,
            loss="mse",
            metrics=[tf.keras.metrics.MeanAbsoluteError(name="mae"),
                     tf.keras.metrics.RootMeanSquaredError(name="rmse")]
        )
        return model

    # fit: aquí podemos afinar también el batch_size
    def fit(self, hp, model, *args, **kwargs):
        return model.fit(*args,
                         batch_size=hp.Choice("batch_size", values=[16, 32, 64, 128], default=32),
                         **kwargs)


# Definimos el afinador. Hyperband usa max_epochs (max_trials es de RandomSearch / BayesianOptimization)
tuner = kt.Hyperband(
    hypermodel=RegresionHyperModel(),
    objective=kt.Objective("val_loss", direction="min"),
    max_epochs=50,              # tope de épocas por configuración
    factor=3,                   # reducción de recursos en Hyperband
    executions_per_trial=1,     # repeticiones por configuración (promedia métricas)
    directory="kt_runs",
    project_name="boston_regression_hb",
    overwrite=True
)

# Definimos los callbacks
early = EarlyStopping(monitor="val_loss", patience=10, restore_best_weights=True)
plateau = ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=5, min_lr=1e-6)

# Lanzar la búsqueda (Hyperband decide cuántas épocas entrena cada configuración)
tuner.search(
    X_train, y_train,
    validation_split=0.2,
    callbacks=[early, plateau],
    verbose=1)

# Resumen de resultados y mejores HPs
tuner.results_summary(num_trials=5)
best_hp = tuner.get_best_hyperparameters(1)[0]
print("\n=== Mejores hiperparámetros ===")
for k, v in best_hp.values.items():
    print(f"{k}: {v}")

# Reconstruimos el mejor modelo desde cero y lo entrenamos con early stopping
best_model = tuner.hypermodel.build(best_hp)

history = best_model.fit(
    X_train, y_train,
    validation_split=0.2,
    epochs=200,
    batch_size=best_hp.get("batch_size"),
    callbacks=[early, plateau],
    verbose=1
)

# Evaluación en test y guardado
test_metrics = best_model.evaluate(X_test, y_test, verbose=0, return_dict=True)
print("\nMétricas en test:", test_metrics)

best_model.save("best_boston_tuned.keras")
print("Modelo guardado en: best_boston_tuned.keras")
```
