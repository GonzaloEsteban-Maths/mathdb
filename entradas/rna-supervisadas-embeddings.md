<!-- notebook -->
# Notebook: Embeddings_Tabulares

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1vZO4mMVpad7NzNQUxR0InzrSRVLgtY4H)*

## Capas de preprocesado y embeddings para datos tabulares

Hasta ahora todas nuestras variables eran numéricas. En los datos reales es muy habitual tener **variables categóricas**: profesión, país, código postal, tipo de contrato...

En este notebook veremos:

1. **Capas de preprocesado de Keras**: `StringLookup`, `CategoryEncoding`, `Discretization`, `Hashing` y `Normalization`.
2. **Embeddings**: representar cada categoría con un vector denso que la red aprende durante el entrenamiento.
3. **Modelos con varias entradas** usando la API funcional.
4. **Comparación** entre one-hot, embeddings y un gradient boosting.
5. **Visualizar lo que ha aprendido la red** en sus embeddings.

**Dataset:** *Adult* (censo de EE. UU.). Queremos predecir si una persona gana más de 50.000 $ al año: clasificación binaria.

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import tensorflow as tf
import keras
from keras import layers
from sklearn.datasets import fetch_openml
from sklearn.model_selection import train_test_split

keras.utils.set_random_seed(42)
```

## 1. Carga y exploración de los datos

```python
df = fetch_openml("adult", version=2, as_frame=True).frame

# Los nombres con guiones dan problemas como nombres de capas: los cambiamos por guiones bajos
df.columns = df.columns.str.replace("-", "_")

print(df.shape)
df.head()
```

```text
(48842, 15)
   age  workclass  fnlwgt     education  education_num      marital_status  \
0   25    Private  226802          11th              7       Never-married   
1   38    Private   89814       HS-grad              9  Married-civ-spouse   
2   28  Local-gov  336951    Assoc-acdm             12  Married-civ-spouse   
3   44    Private  160323  Some-college             10  Married-civ-spouse   
4   18        NaN  103497  Some-college             10       Never-married   

          occupation relationship   race     sex  capital_gain  capital_loss  \
0  Machine-op-inspct    Own-child  Black    Male             0             0   
1    Farming-fishing      Husband  White    Male             0             0   
2    Protective-serv      Husband  White    Male             0             0   
3  Machine-op-inspct      Husband  Black    Male          7688             0   
4                NaN    Own-child  White  Female             0             0   

   hours_per_week native_country  class  
0              40  United-States  <=50K  
1              50  United-States  <=50K  
2              40  United-States   >50K  
3              40  United-States   >50K  
4              30  United-States  <=50K
```

```python
# Balance de clases
df["class"].value_counts(normalize=True)
```

```text
class
<=50K    0.760718
>50K     0.239282
Name: proportion, dtype: float64
```

```python
# Número de categorías distintas de cada variable categórica
df.select_dtypes("category").nunique().sort_values(ascending=False)
```

```text
native_country    41
education         16
occupation        14
workclass          8
marital_status     7
relationship       6
race               5
sex                2
class              2
dtype: int64
```

Fíjate en la **cardinalidad** (nº de categorías) de cada variable: `native_country` tiene unas 40 y `occupation` unas 14. Con one-hot, cada categoría se convierte en una columna; con muchas categorías la entrada crece mucho y la red no sabe que, por ejemplo, dos países se parecen.

Variables que usaremos:

* **Numéricas:** `age`, `education_num`, `capital_gain`, `capital_loss`, `hours_per_week`.
* **Categóricas:** `workclass`, `marital_status`, `occupation`, `relationship`, `native_country`.

Descartamos `fnlwgt` (es un peso muestral del censo, no una característica de la persona), `education` (es la misma información que `education_num`) y `race` y `sex` (son atributos sensibles que no queremos que el modelo use para decidir los ingresos de alguien).

```python
NUM = ["age", "education_num", "capital_gain", "capital_loss", "hours_per_week"]
CAT = ["workclass", "marital_status", "occupation", "relationship", "native_country"]

df = df.copy()
# Los valores que faltan en las categóricas los convertimos en una categoría más
for c in CAT:
    df[c] = df[c].astype("object").fillna("Desconocido").astype(str)

y = (df["class"] == ">50K").astype("int32").to_numpy()

# Split 70 / 15 / 15 estratificado
idx_train, idx_tmp = train_test_split(np.arange(len(df)), test_size=0.3, stratify=y, random_state=42)
idx_val, idx_test = train_test_split(idx_tmp, test_size=0.5, stratify=y[idx_tmp], random_state=42)

df_train, df_val, df_test = df.iloc[idx_train], df.iloc[idx_val], df.iloc[idx_test]
y_train, y_val, y_test = y[idx_train], y[idx_val], y[idx_test]

print(len(df_train), len(df_val), len(df_test))
```

```text
34189 7326 7327
```

Un modelo con **varias entradas** recibe los datos como un **diccionario**: una clave por cada entrada del modelo. Vamos a tener una entrada con todas las numéricas y una entrada por cada variable categórica (como texto).

Keras no acepta arrays de texto de NumPy en `fit`, así que convertimos el texto en tensores de TensorFlow con `tf.constant`.

```python
def a_entradas(d):
    x = {"numericas": tf.constant(d[NUM].to_numpy("float32"))}
    for c in CAT:
        x[c] = tf.constant(d[c].to_numpy().astype(str).reshape(-1, 1))   # texto -> tensor tf.string
    return x

X_train, X_val, X_test = a_entradas(df_train), a_entradas(df_val), a_entradas(df_test)

{k: v[:2].numpy() for k, v in X_train.items()}
```

```text
{'numericas': array([[21.,  9.,  0.,  0., 60.],
        [19., 10.,  0.,  0., 10.]], dtype=float32),
 'workclass': array([[b'Private'],
        [b'Desconocido']], dtype=object),
 'marital_status': array([[b'Never-married'],
        [b'Never-married']], dtype=object),
 'occupation': array([[b'Transport-moving'],
        [b'Desconocido']], dtype=object),
 'relationship': array([[b'Not-in-family'],
        [b'Own-child']], dtype=object),
 'native_country': array([[b'United-States'],
        [b'United-States']], dtype=object)}
```

## 2. Capas de preprocesado de Keras

Estas capas transforman los datos **dentro del modelo**. Se ajustan con `.adapt()` (igual que un `fit` de scikit-learn) y, al guardar el modelo, el preprocesado se guarda con él: al predecir le podemos pasar los datos en bruto.

| Capa | Qué hace |
|---|---|
| `Normalization` | Resta la media y divide por la desviación típica (como `StandardScaler`) |
| `StringLookup` | Convierte cada texto en un índice entero (o en one-hot) |
| `IntegerLookup` | Lo mismo para categorías que ya son números enteros |
| `CategoryEncoding` | Convierte índices enteros en one-hot |
| `Discretization` | Convierte una variable numérica en tramos (intervalos) |
| `Hashing` | Asigna cada categoría a uno de N *cubos* con una función hash, sin vocabulario |

```python
# StringLookup: texto -> índice
lookup = layers.StringLookup()
lookup.adapt(np.array([["Sales"], ["Tech-support"], ["Craft-repair"]]))

print("Vocabulario:", lookup.get_vocabulary())
print(lookup(np.array([["Sales"], ["Craft-repair"], ["Pilot"]])).numpy().ravel())
# "Pilot" no estaba en el vocabulario -> índice 0 ([UNK], categoría desconocida)
```

```text
Vocabulario: ['[UNK]', np.str_('Tech-support'), np.str_('Sales'), np.str_('Craft-repair')]
[2 3 0]
```

```python
# StringLookup con salida one-hot
lookup_oh = layers.StringLookup(output_mode="one_hot")
lookup_oh.adapt(np.array([["Sales"], ["Tech-support"], ["Craft-repair"]]))
print(lookup_oh(np.array([["Sales"], ["Pilot"]])).numpy())
```

```text
[[0 0 1 0]
 [1 0 0 0]]
```

```python
# Discretization + CategoryEncoding: edad -> tramo -> one-hot
tramos = layers.Discretization(bin_boundaries=[25, 35, 50, 65])
edades = np.array([[18], [30], [47], [70]])
idx_tramo = tramos(edades)
print("Tramo:", idx_tramo.numpy().ravel())

one_hot = layers.CategoryEncoding(num_tokens=5, output_mode="one_hot")
print(one_hot(idx_tramo).numpy())
```

```text
Tramo: [0 1 2 4]
[[1. 0. 0. 0. 0.]
 [0. 1. 0. 0. 0.]
 [0. 0. 1. 0. 0.]
 [0. 0. 0. 0. 1.]]
```

```python
# Hashing: no necesita vocabulario ni adapt. Útil con muchísimas categorías
# Inconveniente: dos categorías distintas pueden caer en el mismo cubo (colisión)
hashing = layers.Hashing(num_bins=8)
print(hashing(np.array([["Sales"], ["Tech-support"], ["Pilot"], ["Sales"]])).numpy().ravel())
```

```text
[7 5 3 7]
```

## 3. ¿Qué es un embedding?

Una capa `Embedding(n_categorias, dim)` es una **tabla de vectores**: una fila de `dim` números por cada categoría. La red recibe el índice de la categoría y devuelve su vector.

* Los valores de la tabla son **pesos entrenables**: se aprenden con backpropagation como cualquier otro peso.
* Categorías que influyen de forma parecida en el objetivo acaban con **vectores parecidos**.
* En lugar de una columna por categoría (one-hot), cada categoría ocupa solo `dim` números.

Regla práctica para elegir la dimensión: `dim = min(50, (n_categorias + 1) // 2)`.

```
"Exec-managerial" --StringLookup--> 4 --Embedding--> [0.21, -0.40, 0.05, ...]
```

```python
emb = layers.Embedding(input_dim=5, output_dim=3)
print(emb(np.array([[4], [1]])).numpy())   # forma (2, 1, 3): 2 muestras, 1 categoría, vector de 3
print(emb.get_weights()[0].shape)          # la tabla: 5 categorías x 3 dimensiones
```

```text
[[[ 0.04660337 -0.00296589  0.00029464]]

 [[ 0.04499895 -0.04219389  0.01523323]]]
(5, 3)
```

## 4. Modelo con varias entradas

Construimos la red con la **API funcional**. Cada variable categórica tiene su propia entrada y su propio preprocesado; al final todo se une con `Concatenate`:

```
numericas ─ Normalization ─────────────────┐
workclass ─ StringLookup ─ (one-hot o Embedding) ┤
occupation ─ StringLookup ─ (one-hot o Embedding) ├─ Concatenate ─ Dense ─ Dense ─ salida
...                                         ┘
```

Escribimos una función que construye el modelo en las dos versiones, para poder compararlas en igualdad de condiciones.

```python
def construir_modelo(modo):
    # modo = "onehot" o "embedding"
    entradas, partes = {}, []

    # Entrada numérica
    x_num = keras.Input(shape=(len(NUM),), name="numericas")
    norm = layers.Normalization(name="norm_numericas")
    norm.adapt(X_train["numericas"])
    entradas["numericas"] = x_num
    partes.append(norm(x_num))

    # Una entrada por cada variable categórica
    for c in CAT:
        x_cat = keras.Input(shape=(1,), dtype="string", name=c)
        entradas[c] = x_cat

        if modo == "onehot":
            lookup = layers.StringLookup(output_mode="one_hot", name=f"onehot_{c}")
            lookup.adapt(X_train[c])
            partes.append(lookup(x_cat))
        else:
            lookup = layers.StringLookup(name=f"lookup_{c}")
            lookup.adapt(X_train[c])
            n = lookup.vocabulary_size()
            dim = min(50, (n + 1) // 2)
            v = layers.Embedding(input_dim=n, output_dim=dim, name=f"emb_{c}")(lookup(x_cat))
            partes.append(layers.Flatten(name=f"flat_{c}")(v))

    x = layers.Concatenate(name="union")(partes)
    x = layers.Dense(64, activation="relu")(x)
    x = layers.Dropout(0.3)(x)
    x = layers.Dense(32, activation="relu")(x)
    salida = layers.Dense(1, activation="sigmoid", name="mas_de_50k")(x)

    modelo = keras.Model(entradas, salida, name=f"adult_{modo}")
    modelo.compile(optimizer=keras.optimizers.Adam(1e-3),
                   loss="binary_crossentropy",
                   metrics=["accuracy", keras.metrics.AUC(name="auc"),
                            keras.metrics.Recall(name="recall")])
    return modelo
```

```python
callbacks = [keras.callbacks.EarlyStopping(monitor="val_auc", mode="max", patience=5,
                                           restore_best_weights=True)]

def entrenar(modelo, **kwargs):
    return modelo.fit(X_train, y_train, validation_data=(X_val, y_val),
                      epochs=40, batch_size=256, callbacks=callbacks, verbose=0, **kwargs)
```

### 4.1 Versión one-hot

```python
modelo_oh = construir_modelo("onehot")
modelo_oh.summary()
hist_oh = entrenar(modelo_oh)
print(modelo_oh.evaluate(X_test, y_test, verbose=0, return_dict=True))
```

```text
Model: "adult_onehot"
┏━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┓
┃ Layer (type)        ┃ Output Shape      ┃    Param # ┃ Connected to      ┃
┡━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━┩
│ numericas           │ (None, 5)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ workclass           │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ marital_status      │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ occupation          │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ relationship        │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ native_country      │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ norm_numericas      │ (None, 5)         │         11 │ numericas[0][0]   │
│ (Normalization)     │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ onehot_workclass    │ (None, 10)        │          0 │ workclass[0][0]   │
│ (StringLookup)      │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ onehot_marital_sta… │ (None, 8)         │          0 │ marital_status[0… │
│ (StringLookup)      │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ onehot_occupation   │ (None, 16)        │          0 │ occupation[0][0]  │
│ (StringLookup)      │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ onehot_relationship │ (None, 7)         │          0 │ relationship[0][… │
│ (StringLookup)      │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ onehot_native_coun… │ (None, 43)        │          0 │ native_country[0… │
│ (StringLookup)      │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ union (Concatenate) │ (None, 89)        │          0 │ norm_numericas[0… │
│                     │                   │            │ onehot_workclass… │
│                     │                   │            │ onehot_marital_s… │
│                     │                   │            │ onehot_occupatio… │
│                     │                   │            │ onehot_relations… │
│                     │                   │            │ onehot_native_co… │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_6 (Dense)     │ (None, 64)        │      5,760 │ union[0][0]       │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dropout_3 (Dropout) │ (None, 64)        │          0 │ dense_6[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_7 (Dense)     │ (None, 32)        │      2,080 │ dropout_3[0][0]   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ mas_de_50k (Dense)  │ (None, 1)         │         33 │ dense_7[0][0]     │
└─────────────────────┴───────────────────┴────────────┴───────────────────┘
 Total params: 7,884 (30.80 KB)
 Trainable params: 7,873 (30.75 KB)
 Non-trainable params: 11 (48.00 B)
{'accuracy': 0.8594240546226501, 'auc': 0.9105291366577148, 'loss': 0.31062284111976624, 'recall': 0.6286365985870361}
```

### 4.2 Versión con embeddings

```python
modelo_emb = construir_modelo("embedding")
modelo_emb.summary()
hist_emb = entrenar(modelo_emb)
print(modelo_emb.evaluate(X_test, y_test, verbose=0, return_dict=True))
```

```text
Model: "adult_embedding"
┏━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┓
┃ Layer (type)        ┃ Output Shape      ┃    Param # ┃ Connected to      ┃
┡━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━┩
│ workclass           │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ marital_status      │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ occupation          │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ relationship        │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ native_country      │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ lookup_workclass    │ (None, 1)         │          0 │ workclass[0][0]   │
… (49 líneas omitidas) …
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ union (Concatenate) │ (None, 48)        │          0 │ norm_numericas[0… │
│                     │                   │            │ flat_workclass[0… │
│                     │                   │            │ flat_marital_sta… │
│                     │                   │            │ flat_occupation[… │
│                     │                   │            │ flat_relationshi… │
│                     │                   │            │ flat_native_coun… │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_8 (Dense)     │ (None, 64)        │      3,136 │ union[0][0]       │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dropout_4 (Dropout) │ (None, 64)        │          0 │ dense_8[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_9 (Dense)     │ (None, 32)        │      2,080 │ dropout_4[0][0]   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ mas_de_50k (Dense)  │ (None, 1)         │         33 │ dense_9[0][0]     │
└─────────────────────┴───────────────────┴────────────┴───────────────────┘
 Total params: 6,444 (25.18 KB)
 Trainable params: 6,433 (25.13 KB)
 Non-trainable params: 11 (48.00 B)
{'accuracy': 0.8465948104858398, 'auc': 0.9017997980117798, 'loss': 0.3254425823688507, 'recall': 0.6012549996376038}
```

```python
keras.utils.plot_model(modelo_emb, show_shapes=True, show_layer_names=True, dpi=70)
```

![Salida de la celda 25](entradas/rna-supervisadas/embeddings/celda25-1.png)

## 5. Comparación

Añadimos como referencia un **gradient boosting** de scikit-learn, que trabaja directamente con variables categóricas.

```python
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score, accuracy_score, recall_score

def a_tabla_sklearn(d):
    t = d[NUM + CAT].copy()
    for c in CAT:
        t[c] = t[c].astype("category")
    return t

hgb = HistGradientBoostingClassifier(categorical_features="from_dtype", random_state=42)
hgb.fit(a_tabla_sklearn(df_train), y_train)

# Para que las categorías de test se codifiquen igual que en train
t_test = a_tabla_sklearn(df_test)
for c in CAT:
    t_test[c] = pd.Categorical(t_test[c], categories=a_tabla_sklearn(df_train)[c].cat.categories)

p_hgb = hgb.predict_proba(t_test)[:, 1]
```

```python
filas = []
for nombre, m in [("One-hot", modelo_oh), ("Embeddings", modelo_emb)]:
    r = m.evaluate(X_test, y_test, verbose=0, return_dict=True)
    filas.append({"modelo": nombre, "parámetros": m.count_params(),
                  "accuracy": r["accuracy"], "auc": r["auc"], "recall": r["recall"]})

filas.append({"modelo": "Gradient boosting", "parámetros": None,
              "accuracy": accuracy_score(y_test, p_hgb > 0.5),
              "auc": roc_auc_score(y_test, p_hgb),
              "recall": recall_score(y_test, p_hgb > 0.5)})

pd.DataFrame(filas).round(4)
```

```text
              modelo  parámetros  accuracy     auc  recall
0            One-hot      7884.0    0.8594  0.9105  0.6286
1         Embeddings      6444.0    0.8466  0.9018  0.6013
2  Gradient boosting         NaN    0.8727  0.9279  0.6520
```

**¿Cómo interpretarlo?**

* En este dataset las tres opciones dan resultados **muy parecidos**. Es lo normal: las variables tienen pocas categorías y hay muchos datos por categoría.
* Los embeddings marcan la diferencia cuando hay **muchas categorías** (miles de productos, usuarios, códigos postales...): el one-hot se vuelve enorme y disperso.
* En datos tabulares, los **gradient boosting** son una referencia muy difícil de batir. Una red neuronal compensa cuando hay muchísimos datos, entradas mixtas (texto, imágenes + tabla) o cuando queremos reutilizar los embeddings.

```python
plt.figure(figsize=(7, 4))
plt.plot(hist_oh.history["val_auc"], label="One-hot")
plt.plot(hist_emb.history["val_auc"], label="Embeddings")
plt.xlabel("Época"); plt.ylabel("AUC en validación"); plt.legend(); plt.grid(alpha=0.3)
plt.show()
```

![Salida de la celda 30](entradas/rna-supervisadas/embeddings/celda30-1.png)

### 5.1 Clases desbalanceadas: `class_weight`

Solo el ~24 % de las personas gana más de 50K. El modelo tiende a predecir la clase mayoritaria y el **recall** de la clase positiva es bajo. Con `class_weight` damos más peso a los errores en la clase minoritaria.

```python
pesos = {0: 1.0, 1: (y_train == 0).sum() / (y_train == 1).sum()}
print("Pesos:", pesos)

modelo_emb_w = construir_modelo("embedding")
entrenar(modelo_emb_w, class_weight=pesos)

print("Sin pesos:", modelo_emb.evaluate(X_test, y_test, verbose=0, return_dict=True))
print("Con pesos:", modelo_emb_w.evaluate(X_test, y_test, verbose=0, return_dict=True))
```

```text
Pesos: {0: 1.0, 1: np.float64(3.1790734629018456)}
Sin pesos: {'accuracy': 0.8465948104858398, 'auc': 0.9017997980117798, 'loss': 0.3254425823688507, 'recall': 0.6012549996376038}
Con pesos: {'accuracy': 0.7866793870925903, 'auc': 0.9015421271324158, 'loss': 0.40438881516456604, 'recall': 0.8750712871551514}
```

Con pesos sube el **recall** (detectamos más personas con ingresos altos) a costa de bajar algo la **accuracy**: más falsos positivos.

## 6. ¿Qué ha aprendido la red? Visualizar los embeddings

Cada fila de la tabla de una capa `Embedding` es el vector aprendido para una categoría. Los proyectamos en 2D con **PCA** para verlos.

```python
from sklearn.decomposition import PCA

def ver_embedding(modelo, variable):
    vocab = modelo.get_layer(f"lookup_{variable}").get_vocabulary()
    tabla = modelo.get_layer(f"emb_{variable}").get_weights()[0]
    xy = PCA(n_components=2).fit_transform(tabla)

    plt.figure(figsize=(9, 7))
    plt.scatter(xy[:, 0], xy[:, 1])
    for (px, py), etiqueta in zip(xy, vocab):
        plt.annotate(etiqueta, (px, py), fontsize=8)
    plt.title(f"Embedding de '{variable}' proyectado con PCA")
    plt.show()

ver_embedding(modelo_emb, "occupation")
```

![Salida de la celda 35](entradas/rna-supervisadas/embeddings/celda35-1.png)

```python
def parecidas(modelo, variable, categoria, k=5):
    vocab = modelo.get_layer(f"lookup_{variable}").get_vocabulary()
    tabla = modelo.get_layer(f"emb_{variable}").get_weights()[0]
    tabla = tabla / np.linalg.norm(tabla, axis=1, keepdims=True)   # normalizamos -> similitud coseno
    sim = tabla @ tabla[vocab.index(categoria)]
    orden = np.argsort(-sim)[1:k + 1]
    return pd.DataFrame({"categoría": [vocab[i] for i in orden], "similitud": sim[orden].round(3)})

parecidas(modelo_emb, "occupation", "Exec-managerial")
```

```text
         categoría  similitud
0   Prof-specialty      0.652
1  Protective-serv      0.352
2     Armed-Forces      0.071
3     Tech-support      0.032
4            [UNK]      0.011
```

Nadie le ha dicho a la red qué profesiones se parecen: lo ha **aprendido** a partir del objetivo (ingresos). Las profesiones con ingresos parecidos acaban cerca en el espacio del embedding.

Esta idea, **aprender una representación útil de los datos**, es el punto de partida de las redes **no supervisadas** del siguiente tema.

## 7. Guardar el modelo y predecir con datos en bruto

Como el preprocesado está dentro del modelo, al cargarlo le podemos pasar los datos tal cual, sin escalar ni codificar nada.

```python
modelo_emb.save("adult_embeddings.keras")
cargado = keras.models.load_model("adult_embeddings.keras")

persona = {
    "numericas": tf.constant([[45, 13, 0, 0, 50]], dtype="float32"),  # edad, educación, ganancias, pérdidas, horas
    "workclass": tf.constant([["Private"]]),
    "marital_status": tf.constant([["Married-civ-spouse"]]),
    "occupation": tf.constant([["Exec-managerial"]]),
    "relationship": tf.constant([["Husband"]]),
    "native_country": tf.constant([["Spain"]]),
}
print(f"Probabilidad de ganar más de 50K: {cargado.predict(persona, verbose=0)[0, 0]:.2%}")
```

```text
Probabilidad de ganar más de 50K: 70.53%
```

## Resumen

* Las **capas de preprocesado** (`Normalization`, `StringLookup`, `Discretization`, `Hashing`...) se ajustan con `adapt()` y viajan dentro del modelo.
* Un **embedding** convierte cada categoría en un vector denso que se aprende durante el entrenamiento. Dimensión orientativa: `min(50, (n + 1) // 2)`.
* Con la **API funcional** podemos tener una entrada por variable y unirlas con `Concatenate`.
* En tabulares pequeños, one-hot, embeddings y gradient boosting rinden parecido. Los embeddings brillan con **alta cardinalidad**.
* Los vectores aprendidos agrupan categorías parecidas: la red **aprende representaciones**.
