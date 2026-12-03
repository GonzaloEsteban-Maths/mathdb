<!-- notebook -->
# Notebook: House prices (Kaggle)

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1lT-dHFp3AbgEwstwl_X9Gp85aUvfbIHK)*

### Importación de librerías.

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.impute import KNNImputer
from sklearn.preprocessing import LabelEncoder
from sklearn.preprocessing import OneHotEncoder
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.layers import StringLookup, CategoryEncoding
from tensorflow import keras
from tensorflow.keras import layers
```

## House Prices competition - Kaggle

Cargamos el conjunto de datos de la competición.

```python
test = pd.read_csv(r"/content/drive/MyDrive/House Prices -  Competititon Kaggle/test.csv")
train = pd.read_csv(r"/content/drive/MyDrive/House Prices -  Competititon Kaggle/train.csv")
```

## EDA

### Estadística descriptiva

```python
print(train.shape)
```

```text
(1460, 81)
```

```python
print(train.head())
```

```text
   Id  MSSubClass MSZoning  LotFrontage  LotArea Street Alley LotShape  \
0   1          60       RL         65.0     8450   Pave   NaN      Reg   
1   2          20       RL         80.0     9600   Pave   NaN      Reg   
2   3          60       RL         68.0    11250   Pave   NaN      IR1   
3   4          70       RL         60.0     9550   Pave   NaN      IR1   
4   5          60       RL         84.0    14260   Pave   NaN      IR1   

  LandContour Utilities  ... PoolArea PoolQC Fence MiscFeature MiscVal MoSold  \
0         Lvl    AllPub  ...        0    NaN   NaN         NaN       0      2   
1         Lvl    AllPub  ...        0    NaN   NaN         NaN       0      5   
2         Lvl    AllPub  ...        0    NaN   NaN         NaN       0      9   
3         Lvl    AllPub  ...        0    NaN   NaN         NaN       0      2   
4         Lvl    AllPub  ...        0    NaN   NaN         NaN       0     12   

  YrSold  SaleType  SaleCondition  SalePrice  
0   2008        WD         Normal     208500  
1   2007        WD         Normal     181500  
2   2008        WD         Normal     223500  
3   2006        WD        Abnorml     140000  
4   2008        WD         Normal     250000  

[5 rows x 81 columns]
```

```python
print(train.describe())
```

```text
                Id   MSSubClass  LotFrontage        LotArea  OverallQual  \
count  1460.000000  1460.000000  1201.000000    1460.000000  1460.000000   
mean    730.500000    56.897260    70.049958   10516.828082     6.099315   
std     421.610009    42.300571    24.284752    9981.264932     1.382997   
min       1.000000    20.000000    21.000000    1300.000000     1.000000   
25%     365.750000    20.000000    59.000000    7553.500000     5.000000   
50%     730.500000    50.000000    69.000000    9478.500000     6.000000   
75%    1095.250000    70.000000    80.000000   11601.500000     7.000000   
max    1460.000000   190.000000   313.000000  215245.000000    10.000000   

       OverallCond    YearBuilt  YearRemodAdd   MasVnrArea   BsmtFinSF1  ...  \
count  1460.000000  1460.000000   1460.000000  1452.000000  1460.000000  ...   
mean      5.575342  1971.267808   1984.865753   103.685262   443.639726  ...   
std       1.112799    30.202904     20.645407   181.066207   456.098091  ...   
min       1.000000  1872.000000   1950.000000     0.000000     0.000000  ...   
25%       5.000000  1954.000000   1967.000000     0.000000     0.000000  ...   
50%       5.000000  1973.000000   1994.000000     0.000000   383.500000  ...   
75%       6.000000  2000.000000   2004.000000   166.000000   712.250000  ...   
max       9.000000  2010.000000   2010.000000  1600.000000  5644.000000  ...   

        WoodDeckSF  OpenPorchSF  EnclosedPorch    3SsnPorch  ScreenPorch  \
count  1460.000000  1460.000000    1460.000000  1460.000000  1460.000000   
mean     94.244521    46.660274      21.954110     3.409589    15.060959   
std     125.338794    66.256028      61.119149    29.317331    55.757415   
min       0.000000     0.000000       0.000000     0.000000     0.000000   
25%       0.000000     0.000000       0.000000     0.000000     0.000000   
50%       0.000000    25.000000       0.000000     0.000000     0.000000   
75%     168.000000    68.000000       0.000000     0.000000     0.000000   
max     857.000000   547.000000     552.000000   508.000000   480.000000   

          PoolArea       MiscVal       MoSold       YrSold      SalePrice  
count  1460.000000   1460.000000  1460.000000  1460.000000    1460.000000  
mean      2.758904     43.489041     6.321918  2007.815753  180921.195890  
std      40.177307    496.123024     2.703626     1.328095   79442.502883  
min       0.000000      0.000000     1.000000  2006.000000   34900.000000  
25%       0.000000      0.000000     5.000000  2007.000000  129975.000000  
50%       0.000000      0.000000     6.000000  2008.000000  163000.000000  
75%       0.000000      0.000000     8.000000  2009.000000  214000.000000  
max     738.000000  15500.000000    12.000000  2010.000000  755000.000000  

[8 rows x 38 columns]
```

```python
print(train.info())
```

```text
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 1460 entries, 0 to 1459
Data columns (total 81 columns):
 #   Column         Non-Null Count  Dtype  
---  ------         --------------  -----  
 0   Id             1460 non-null   int64  
 1   MSSubClass     1460 non-null   int64  
 2   MSZoning       1460 non-null   object 
 3   LotFrontage    1201 non-null   float64
 4   LotArea        1460 non-null   int64  
 5   Street         1460 non-null   object 
 6   Alley          91 non-null     object 
 7   LotShape       1460 non-null   object 
 8   LandContour    1460 non-null   object 
 9   Utilities      1460 non-null   object 
 10  LotConfig      1460 non-null   object 
 11  LandSlope      1460 non-null   object 
 12  Neighborhood   1460 non-null   object 
 13  Condition1     1460 non-null   object 
 14  Condition2     1460 non-null   object 
… (49 líneas omitidas) …
 64  GarageCond     1379 non-null   object 
 65  PavedDrive     1460 non-null   object 
 66  WoodDeckSF     1460 non-null   int64  
 67  OpenPorchSF    1460 non-null   int64  
 68  EnclosedPorch  1460 non-null   int64  
 69  3SsnPorch      1460 non-null   int64  
 70  ScreenPorch    1460 non-null   int64  
 71  PoolArea       1460 non-null   int64  
 72  PoolQC         7 non-null      object 
 73  Fence          281 non-null    object 
 74  MiscFeature    54 non-null     object 
 75  MiscVal        1460 non-null   int64  
 76  MoSold         1460 non-null   int64  
 77  YrSold         1460 non-null   int64  
 78  SaleType       1460 non-null   object 
 79  SaleCondition  1460 non-null   object 
 80  SalePrice      1460 non-null   int64  
dtypes: float64(3), int64(35), object(43)
memory usage: 924.0+ KB
None
```

Hay muchos valores nulos por lo que hay que ver como imputarlos en cada uno de los casos.

```python
# Mostrar solo columnas con nulos y su porcentaje
nulls_pct = (train.isnull().sum() / len(train)) * 100
print(nulls_pct[nulls_pct > 0])
```

```text
LotFrontage     17.739726
Alley           93.767123
MasVnrType      59.726027
MasVnrArea       0.547945
BsmtQual         2.534247
BsmtCond         2.534247
BsmtExposure     2.602740
BsmtFinType1     2.534247
BsmtFinType2     2.602740
Electrical       0.068493
FireplaceQu     47.260274
GarageType       5.547945
GarageYrBlt      5.547945
GarageFinish     5.547945
GarageQual       5.547945
GarageCond       5.547945
PoolQC          99.520548
Fence           80.753425
MiscFeature     96.301370
dtype: float64
```

Separo en columnas categóricas y numéricas.

```python
nulls_pct = (train.isnull().sum() / len(train)) * 100
nulls_pct = nulls_pct[nulls_pct > 0]   # solo columnas con nulos

num_cols_nulls = train[nulls_pct.index].select_dtypes(include=['int64','float64']).columns
cat_cols_nulls = train[nulls_pct.index].select_dtypes(include=['object']).columns

print("Numéricas con nulos:")
print(num_cols_nulls.tolist())

print("Categóricas con nulos:")
print(cat_cols_nulls.tolist())
```

```text
Numéricas con nulos:
['LotFrontage', 'MasVnrArea', 'GarageYrBlt']
Categóricas con nulos:
['Alley', 'MasVnrType', 'BsmtQual', 'BsmtCond', 'BsmtExposure', 'BsmtFinType1', 'BsmtFinType2', 'Electrical', 'FireplaceQu', 'GarageType', 'GarageFinish', 'GarageQual', 'GarageCond', 'PoolQC', 'Fence', 'MiscFeature']
```

### Imputación de valores faltantes a partir del KNN

```python

#    n_neighbors=5 suele ir bien; weights='distance' pondera por cercanía
imputer = KNNImputer(n_neighbors=5, weights='distance')
train[num_cols_nulls] = imputer.fit_transform(train[num_cols_nulls])

for c in num_cols_nulls:
    # Si originalmente era entero y no hay decimales "reales", puedes redondear
    if str(train[c].dtype) == 'float64' and c in num_cols_nulls:
        # Si sabes que debe ser entero (p.ej., conteos), redondea:
        if (train[c] % 1 == 0).all():
            train[c] = train[c].round().astype('Int64')  # entero "nullable" de pandas
```

```python
# Mostrar solo columnas con nulos y su porcentaje
nulls_pct = (train.isnull().sum() / len(train)) * 100
print(nulls_pct[nulls_pct > 0])
```

```text
Alley           93.767123
MasVnrType      59.726027
BsmtQual         2.534247
BsmtCond         2.534247
BsmtExposure     2.602740
BsmtFinType1     2.534247
BsmtFinType2     2.602740
Electrical       0.068493
FireplaceQu     47.260274
GarageType       5.547945
GarageFinish     5.547945
GarageQual       5.547945
GarageCond       5.547945
PoolQC          99.520548
Fence           80.753425
MiscFeature     96.301370
dtype: float64
```

### Imputación de valores faltantes a traves de una capa de embedding dentro de la RNA.

Observamos la gran dificultad de categorizar tantas columnas.

```python
cat_cols = train.select_dtypes(include=['object', 'category']).columns


for col in cat_cols:
    plt.figure(figsize=(10, 5))
    sns.boxplot(x=col, y="SalePrice", data=train)
    plt.title(f"Distribución de SalePrice por {col}", fontsize=14)
    plt.xticks(rotation=45)  # Rotar etiquetas si son muchas categorías
    plt.tight_layout()
    plt.show()
```

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-1.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-2.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-3.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-4.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-5.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-6.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-7.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-8.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-9.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-10.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-11.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-12.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-13.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-14.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-15.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-16.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-17.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-18.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-19.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-20.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-21.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-22.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-23.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-24.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-25.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-26.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-27.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-28.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-29.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-30.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-31.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-32.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-33.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-34.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-35.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-36.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-37.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-38.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-39.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-40.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-41.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-42.png)

![Salida de la celda 20](entradas/rna-supervisadas/house-prices/celda20-43.png)

Parece que hay demasiadas variables categoricas, por lo que para hacer la codificación vamos a usar un modelo de embedding, capaz de convertir las categorias a vectores densos.

Esos vectores densos se convienten en pesos dentro de la red, es decir, valores entrenables que nos permiten ajustar los vectores, para que las clases que esten más correlacionadas entre ellas se unan dentro del esp. vec.

Para ello voy a probar de dos formas diferentes, aplicando one-hot-encoding para las variables con pocas categorias y aplicando embeddings para las variables con muchas categorias.

### Paso 1: Aqui vamos a convertir las variables categóricas que tengan más de 3 categorías a un vector de enteros.

```python
# Detectamos las variables categoricas
cat_cols_all = train.select_dtypes(include=["object", "category"]).columns.tolist()


# Como los embeddings resultan más utiles cuando tenemos muchas categorias
# creamos una regla de decision, si tiene más de 3 clases usa embedding
cat_cols_hi = [c for c in cat_cols_all if train[c].nunique(dropna=False) > 3]
print(f"Categóricas con >3 clases ({len(cat_cols_hi)}):", cat_cols_hi)


#  Crear lookups (en el sentido SQL, vamos a mapear cada clase a un entero) y materializar índices en nuevas columnas *_idx
lookups = {}
for col in cat_cols_hi:
    # Entrenamos el vocabulario con los datos de train (NaN -> "")
    lk = StringLookup(output_mode="int")
    lk.adapt(train[col].fillna("").astype(str).values)

    lookups[col] = lk

    # Indexar train y test a enteros y crear columnas *_idx
    train[col + "_idx"] = lk(tf.constant(train[col].fillna("").astype(str).values)).numpy().astype("int32")
    test[col + "_idx"]  = lk(tf.constant(test[col].fillna("").astype(str).values)).numpy().astype("int32")

# Guardar tamaños de vocabulario (útil para decidir emb_dim después)
vocab_sizes = {col: lookups[col].vocabulary_size() for col in cat_cols_hi}
```

```text
Categóricas con >3 clases (37): ['MSZoning', 'LotShape', 'LandContour', 'LotConfig', 'Neighborhood', 'Condition1', 'Condition2', 'BldgType', 'HouseStyle', 'RoofStyle', 'RoofMatl', 'Exterior1st', 'Exterior2nd', 'MasVnrType', 'ExterQual', 'ExterCond', 'Foundation', 'BsmtQual', 'BsmtCond', 'BsmtExposure', 'BsmtFinType1', 'BsmtFinType2', 'Heating', 'HeatingQC', 'Electrical', 'KitchenQual', 'Functional', 'FireplaceQu', 'GarageType', 'GarageFinish', 'GarageQual', 'GarageCond', 'PoolQC', 'Fence', 'MiscFeature', 'SaleType', 'SaleCondition']
```

```python
print(train["MSZoning_idx"].unique())
```

```text
[1 2 5 3 4]
```

### Paso 2: vamos a codificar las columnas que tengan menos de 3 clases, en este caso usaremos una codificación tipo one-hot

```python
# Buscamos las columnas que tengan más de 3 categorias
cat_cols_lo = [c for c in cat_cols_all if train[c].nunique(dropna=False) <= 3]
print(f"Categóricas con ≤3 clases ({len(cat_cols_lo)}):", cat_cols_lo)

# Para documentar columnas creadas
oh_created_cols = []


for col in cat_cols_lo:
    # Creamos un mapeo a enteros de las categorias
    lk = StringLookup(output_mode="int")
    tr_vals = train[col].fillna("").astype(str).values
    lk.adapt(tr_vals)

    # 3) Mapear a IDs (train/test)
    train_ids = lk(tf.constant(train[col].fillna("").astype(str).values)).numpy().astype("int32")
    test_ids  = lk(tf.constant(test[col].fillna("").astype(str).values)).numpy().astype("int32")

    # 4) One-hot
    num_tokens = lk.vocabulary_size()   # incluye OOV (índice 0)
    enc = CategoryEncoding(num_tokens=num_tokens, output_mode="one_hot")

    train_oh = enc(tf.constant(train_ids)).numpy()
    test_oh  = enc(tf.constant(test_ids)).numpy()

    # 5) Crear columnas en DataFrame (omitimos la columna OOV, idx 0)
    vocab = lk.get_vocabulary()  # posición = índice
    for idx in range(1, num_tokens):
        new_col = f"{col}__class{idx}"
        train[new_col] = train_oh[:, idx]
        test[new_col]  = test_oh[:, idx]
        oh_created_cols.append(new_col)

print(f"Se crearon {len(oh_created_cols)} columnas one-hot (ejemplos): {oh_created_cols[:10]}")

# (Opcional) Si quieres, puedes eliminar las columnas originales de baja cardinalidad:
train.drop(columns=cat_cols_lo, inplace=True)
test.drop(columns=cat_cols_lo, inplace=True)
```

```text
Categóricas con ≤3 clases (6): ['Street', 'Alley', 'Utilities', 'LandSlope', 'CentralAir', 'PavedDrive']
Se crearon 15 columnas one-hot (ejemplos): ['Street__class1', 'Street__class2', 'Alley__class1', 'Alley__class2', 'Alley__class3', 'Utilities__class1', 'Utilities__class2', 'LandSlope__class1', 'LandSlope__class2', 'LandSlope__class3']
```

```python
print(train['Utilities__class1'].unique())
```

```text
[1. 0.]
```

### Paso 3: Construir el embedding para las variables categoricas que tienen más de 3 clases.

```python

# Estoy es un filtro para las columnas que ya podría meter en el modelo directamente
# las que son numéricas y las que han sido codificadas como one-hot

TARGET = "SalePrice"

dense_cols = []

for c in train.columns:
    if c == TARGET: # la columna target no entra en el modelo
        continue
    if c.endswith("_idx"): # las columnas a las que les hemos asignado enteros en el paso 1 tampoco entran en el modelo
        continue
    if c in cat_cols_all: # las columnas del paso 1 a las que les asigne un entero y no he borrado tampoco entran en el modelo
        continue
    dense_cols.append(c) # añadimos a la lista solo las columnas que son numericas o one-hot

# Vamos a ir almacenando las columnas en dos dataframes
X_dense = train[dense_cols].astype("float32").values
X_dense_test = test[dense_cols].astype("float32").values


inputs = {}
embeddings = []

# 1º Generamos la primeracapa de entrada, en este caso solo entran las columnas numericas
# y las tipo one-hot

dense_in = keras.Input(shape=(len(dense_cols),)) # Esta así para estar en formato serie de pandas
inputs["dense_in"] = dense_in

# 2º Normalizamos la variable X, solamente contiene las numericas y las one-hot
norm = layers.Normalization()
norm.adapt(X_dense)
dense_vec = norm(dense_in)

#  Inputs y capas de embedding por columna *_idx
emb_config = []  # Voy a usar esta lista vacia para documentar el proceso de embedding
                 # en este caso [nombre de la columna, tamaño del vocabulario, dimension del vector]

# 3º Vamos a crear las capas de embedding del modelo para las columnas que
# tienen más de 3 clases.

# Estas capas de embedding van a generar unos vectores densos para cada clase,
# pero estos van a ser entrenables, eso quiere decir que en cada paso del
# entrenamiento, se van a ir actualizando y tomando menos distancia unos de
# otros si el modelo considera que las clases son mas o menos parecidas.

for col in cat_cols_hi:
    idx_name = col + "_idx"

    vocab_size = int(vocab_sizes[col])

    # Aqui implementamos un "truco" matemático recomendado por el GPT, tomar
    # una dimension de vector entre 4 y 64 en realidad, no haría falta ya que
    # todas las columnas que han entrado por aqui ya tienen un valor minimo de
    # clases de 4 y la raiz cuadrada del numero de clases, en el caso que nos
    # ocupa, nunca superaran las 4096 cuya raiz cuadrada es 64
    emb_dim = int(np.clip(round(np.sqrt(vocab_size)), 4, 64))  # heurística

    # capa de entrada de la columna con enteros, por eso solo tiene shape = (1,)
    inp = keras.Input(shape=(1,), dtype="int32", name=f"{idx_name}_in")
    inputs[f"{idx_name}_in"] = inp


    emb = layers.Embedding(input_dim=vocab_size, output_dim=emb_dim, name=f"{col}_emb")(inp)
    # la salida de la anterior capa tendra una pinta
    """
    [
    [[0.1, -0.3, ..., 0.2]],   # vector de la categoría 2
    [[0.5,  0.8, ..., -0.1]],  # vector de la categoría 4
    [[-0.7, 0.2, ..., 0.05]]   # vector de la categoría 1
    ]
    """
    # para aplanar el tensor usamos la siguiente linea
    emb = layers.Reshape((emb_dim,), name=f"{col}_emb_flat")(emb)



    embeddings.append(emb)
    emb_config.append((col, vocab_size, emb_dim)) # Aqui almaceno la document.



# Por ultimo creamos la capa de entrada definitiva que concatena todas las
# features que van a entrar el modelo:
# Columnas numericas + Columnas One-hot + Columnas embedding
feats = layers.Concatenate(name="all_features")([dense_vec] + embeddings)

# Ahora que hemos concatenado todas las entradas, podemos terminar de definir
# el modelo

x = layers.Dense(600, activation="relu")(feats)
x = layers.Dropout(0.25)(x)
x = layers.Dense(300, activation="relu")(x)
x = layers.Dropout(0.20)(x)
x = layers.Dense(150, activation="relu")(x)
x = layers.Dropout(0.15)(x)
x = layers.Dense(50, activation="relu")(x)
x = layers.Dropout(0.10)(x)

out = layers.Dense(1, name="y")(x)

model = keras.Model(inputs=inputs, outputs=out, name="houseprice_mlp")
print(model.summary())
```

```text
Model: "houseprice_mlp"
┏━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━┓
┃ Layer (type)        ┃ Output Shape      ┃    Param # ┃ Connected to      ┃
┡━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━┩
│ MSZoning_idx_in     │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ LotShape_idx_in     │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ LandContour_idx_in  │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ LotConfig_idx_in    │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ Neighborhood_idx_in │ (None, 1)         │          0 │ -                 │
│ (InputLayer)        │                   │            │                   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ Condition1_idx_in   │ (None, 1)         │          0 │ -                 │
… (364 líneas omitidas) …
│ dropout (Dropout)   │ (None, 600)       │          0 │ dense[0][0]       │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_1 (Dense)     │ (None, 300)       │    180,300 │ dropout[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dropout_1 (Dropout) │ (None, 300)       │          0 │ dense_1[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_2 (Dense)     │ (None, 150)       │     45,150 │ dropout_1[0][0]   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dropout_2 (Dropout) │ (None, 150)       │          0 │ dense_2[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dense_3 (Dense)     │ (None, 50)        │      7,550 │ dropout_2[0][0]   │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ dropout_3 (Dropout) │ (None, 50)        │          0 │ dense_3[0][0]     │
├─────────────────────┼───────────────────┼────────────┼───────────────────┤
│ y (Dense)           │ (None, 1)         │         51 │ dropout_3[0][0]   │
└─────────────────────┴───────────────────┴────────────┴───────────────────┘
 Total params: 355,538 (1.36 MB)
 Trainable params: 355,433 (1.36 MB)
 Non-trainable params: 105 (424.00 B)
None
```

Keras no puede recibir directamente un DataFrame de pandas.

Necesita un diccionario donde:

1. la clave sea el nombre de la keras.Input que definiste en tu modelo,

2. el valor sea un numpy.array con la forma (batch_size, n_features) y el tipo de dato correcto.

Esta función es ese puente entre pandas y Keras.

En nuestro caso, tenemos en `inputs` dos tipos de clave, una que se llama `dense_in`que es la que contiene las variables numericas y one-hot y otro que contiene el nombre de las columnas que van a pasar por la capa de embedding `..._idx_in`.

```python
def make_model_inputs(df):
    feed = {"dense_in": df[dense_cols].astype("float32").values}
    for col in cat_cols_hi:
        idx_name = col + "_idx"
        feed[f"{idx_name}_in"] = df[idx_name].astype("int32").values.reshape(-1, 1)
    return feed

print("\nEjemplo shapes de inputs:")
example_feed = make_model_inputs(train.iloc[:15])
for k, v in example_feed.items():
    print(f"  {k:18s} -> {v.shape}")
```

```text

Ejemplo shapes de inputs:
  dense_in           -> (15, 52)
  MSZoning_idx_in    -> (15, 1)
  LotShape_idx_in    -> (15, 1)
  LandContour_idx_in -> (15, 1)
  LotConfig_idx_in   -> (15, 1)
  Neighborhood_idx_in -> (15, 1)
  Condition1_idx_in  -> (15, 1)
  Condition2_idx_in  -> (15, 1)
  BldgType_idx_in    -> (15, 1)
  HouseStyle_idx_in  -> (15, 1)
  RoofStyle_idx_in   -> (15, 1)
  RoofMatl_idx_in    -> (15, 1)
  Exterior1st_idx_in -> (15, 1)
  Exterior2nd_idx_in -> (15, 1)
  MasVnrType_idx_in  -> (15, 1)
  ExterQual_idx_in   -> (15, 1)
  ExterCond_idx_in   -> (15, 1)
  Foundation_idx_in  -> (15, 1)
  BsmtQual_idx_in    -> (15, 1)
  BsmtCond_idx_in    -> (15, 1)
  BsmtExposure_idx_in -> (15, 1)
  BsmtFinType1_idx_in -> (15, 1)
  BsmtFinType2_idx_in -> (15, 1)
  Heating_idx_in     -> (15, 1)
  HeatingQC_idx_in   -> (15, 1)
  Electrical_idx_in  -> (15, 1)
  KitchenQual_idx_in -> (15, 1)
  Functional_idx_in  -> (15, 1)
  FireplaceQu_idx_in -> (15, 1)
  GarageType_idx_in  -> (15, 1)
  GarageFinish_idx_in -> (15, 1)
  GarageQual_idx_in  -> (15, 1)
  GarageCond_idx_in  -> (15, 1)
  PoolQC_idx_in      -> (15, 1)
  Fence_idx_in       -> (15, 1)
  MiscFeature_idx_in -> (15, 1)
  SaleType_idx_in    -> (15, 1)
  SaleCondition_idx_in -> (15, 1)
```

### Paso 4: Entrenar el modelo, configurar el `.compile` y el `.fit`

```python

USE_LOG_TARGET = False   # Pon False si quieres predecir en escala original
EPOCHS = 500
BATCH_SIZE = 150
VAL_SIZE = 0.2
SEED = 42

# ---------- B) Preparar X,y y split ----------
y_raw = train[TARGET].astype("float32").values
y = np.log1p(y_raw) if USE_LOG_TARGET else y_raw

X_train_df, X_val_df, y_train, y_val = train_test_split(
    train, y, test_size=VAL_SIZE, random_state=SEED
)

X_train = make_model_inputs(X_train_df)
X_val   = make_model_inputs(X_val_df)

# ---------- C) Cabeza MLP sobre 'feats' (salida del preprocesado del Paso 3) ----------

# Pérdida y métricas (si usamos log, la pérdida es MSE en log; además reportamos MAE en escala original al final)
model.compile(optimizer=keras.optimizers.Adam(learning_rate=1e-3),
              loss="mse",
              metrics=["mae"])

# ---------- D) Callbacks ----------
early = keras.callbacks.EarlyStopping(
    monitor="val_loss", patience=25, restore_best_weights=True
)
plateau = keras.callbacks.ReduceLROnPlateau(
    monitor="val_loss", factor=0.5, patience=5, min_lr=1e-6
)

# ---------- E) Entrenamiento ----------
hist = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    callbacks=[early, plateau],
    verbose=1
)

# ---------- F) Evaluación: métricas útiles ----------
# Métrica primaria: RMSE en la escala de entrenamiento (log o lineal)
from math import sqrt
val_pred = model.predict(X_val, verbose=0).ravel()

if USE_LOG_TARGET:
    rmse_log = sqrt(np.mean((val_pred - y_val)**2))
    # Pasar a escala original para interpretar: MAE y RMSE
    val_pred_lin = np.expm1(val_pred)
    y_val_lin = np.expm1(y_val)
    mae_lin = np.mean(np.abs(val_pred_lin - y_val_lin))
    rmse_lin = sqrt(np.mean((val_pred_lin - y_val_lin)**2))
    print(f"[VAL] RMSE(log): {rmse_log:.4f}  |  MAE(lineal): {mae_lin:,.2f}  |  RMSE(lineal): {rmse_lin:,.2f}")
else:
    rmse_lin = sqrt(np.mean((val_pred - y_val)**2))
    mae_lin = np.mean(np.abs(val_pred - y_val))
    print(f"[VAL] MAE(lineal): {mae_lin:,.2f}  |  RMSE(lineal): {rmse_lin:,.2f}")

# ---------- G) Predicción sobre test y (opcional) submission.csv ----------
X_test = make_model_inputs(test)
test_pred = model.predict(X_test, verbose=0).ravel()

if USE_LOG_TARGET:
    test_pred = np.expm1(test_pred)
```

```text
Epoch 1/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 8s 137ms/step - loss: 38067798016.0000 - mae: 179947.9375 - val_loss: 39649599488.0000 - val_mae: 178828.1562 - learning_rate: 0.0010
Epoch 2/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 37741236224.0000 - mae: 178711.2500 - val_loss: 39619555328.0000 - val_mae: 178752.3750 - learning_rate: 0.0010
Epoch 3/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 37615054848.0000 - mae: 179525.1875 - val_loss: 39432507392.0000 - val_mae: 178284.8750 - learning_rate: 0.0010
Epoch 4/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 31ms/step - loss: 38877040640.0000 - mae: 181725.4062 - val_loss: 38482960384.0000 - val_mae: 175863.5000 - learning_rate: 0.0010
Epoch 5/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 37937811456.0000 - mae: 178512.8281 - val_loss: 34730438656.0000 - val_mae: 165770.8281 - learning_rate: 0.0010
Epoch 6/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 32666046464.0000 - mae: 163936.7656 - val_loss: 23789920256.0000 - val_mae: 131560.5312 - learning_rate: 0.0010
Epoch 7/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 18513319936.0000 - mae: 116731.0547 - val_loss: 6292717568.0000 - val_mae: 44923.1367 - learning_rate: 0.0010
Epoch 8/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 4628869632.0000 - mae: 47770.8828 - val_loss: 6855214592.0000 - val_mae: 72546.3125 - learning_rate: 0.0010
Epoch 9/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 5108869632.0000 - mae: 60684.0039 - val_loss: 3714172672.0000 - val_mae: 33695.6523 - learning_rate: 0.0010
Epoch 10/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 2909694976.0000 - mae: 34878.4219 - val_loss: 3587454208.0000 - val_mae: 31372.6855 - learning_rate: 0.0010
… (189 líneas omitidas) …
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 27ms/step - loss: 862243328.0000 - mae: 20218.7402 - val_loss: 945049088.0000 - val_mae: 17741.9141 - learning_rate: 1.5625e-05
Epoch 106/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 958886848.0000 - mae: 21202.6953 - val_loss: 944371264.0000 - val_mae: 17735.8906 - learning_rate: 1.5625e-05
Epoch 107/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 1233152128.0000 - mae: 21398.9688 - val_loss: 944088064.0000 - val_mae: 17732.6035 - learning_rate: 1.5625e-05
Epoch 108/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 1089514496.0000 - mae: 20351.3711 - val_loss: 944516288.0000 - val_mae: 17736.2383 - learning_rate: 1.5625e-05
Epoch 109/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 1127874816.0000 - mae: 20663.7812 - val_loss: 945351104.0000 - val_mae: 17742.2871 - learning_rate: 1.5625e-05
Epoch 110/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 31ms/step - loss: 1096592896.0000 - mae: 21138.3691 - val_loss: 945135040.0000 - val_mae: 17739.6465 - learning_rate: 7.8125e-06
Epoch 111/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 989987648.0000 - mae: 20196.2734 - val_loss: 945279168.0000 - val_mae: 17740.5449 - learning_rate: 7.8125e-06
Epoch 112/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 29ms/step - loss: 1089543552.0000 - mae: 21170.7871 - val_loss: 945118208.0000 - val_mae: 17738.1484 - learning_rate: 7.8125e-06
Epoch 113/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 28ms/step - loss: 1018769088.0000 - mae: 21089.9316 - val_loss: 945467648.0000 - val_mae: 17741.8730 - learning_rate: 7.8125e-06
Epoch 114/500
8/8 ━━━━━━━━━━━━━━━━━━━━ 0s 30ms/step - loss: 1170569600.0000 - mae: 21258.7734 - val_loss: 945346688.0000 - val_mae: 17740.4316 - learning_rate: 7.8125e-06
[VAL] MAE(lineal): 17,619.98  |  RMSE(lineal): 30,620.67
```

```python
# Generar archivo de envío Kaggle si existe la columna 'Id' en test
if "Id" in test.columns:
    sub = pd.DataFrame({"Id": test["Id"].values, "SalePrice": test_pred})
    sub_path = "submission_mlp.csv"
    sub.to_csv(sub_path, index=False)
    print(f"Submission guardada en: {sub_path}  → {len(sub)} filas")
else:
    print("⚠️ 'test' no tiene columna 'Id'; saltando creación de submission.")
```

```text
Submission guardada en: submission_mlp.csv  → 1459 filas
```

## Comparación con CATBOOST

```python
!pip install catboost
```

```text
Collecting catboost
  Downloading catboost-1.2.8-cp312-cp312-manylinux2014_x86_64.whl.metadata (1.2 kB)
Requirement already satisfied: graphviz in /usr/local/lib/python3.12/dist-packages (from catboost) (0.21)
Requirement already satisfied: matplotlib in /usr/local/lib/python3.12/dist-packages (from catboost) (3.10.0)
Requirement already satisfied: numpy<3.0,>=1.16.0 in /usr/local/lib/python3.12/dist-packages (from catboost) (2.0.2)
Requirement already satisfied: pandas>=0.24 in /usr/local/lib/python3.12/dist-packages (from catboost) (2.2.2)
Requirement already satisfied: scipy in /usr/local/lib/python3.12/dist-packages (from catboost) (1.16.2)
Requirement already satisfied: plotly in /usr/local/lib/python3.12/dist-packages (from catboost) (5.24.1)
Requirement already satisfied: six in /usr/local/lib/python3.12/dist-packages (from catboost) (1.17.0)
Requirement already satisfied: python-dateutil>=2.8.2 in /usr/local/lib/python3.12/dist-packages (from pandas>=0.24->catboost) (2.9.0.post0)
Requirement already satisfied: pytz>=2020.1 in /usr/local/lib/python3.12/dist-packages (from pandas>=0.24->catboost) (2025.2)
Requirement already satisfied: tzdata>=2022.7 in /usr/local/lib/python3.12/dist-packages (from pandas>=0.24->catboost) (2025.2)
Requirement already satisfied: contourpy>=1.0.1 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (1.3.3)
Requirement already satisfied: cycler>=0.10 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (0.12.1)
Requirement already satisfied: fonttools>=4.22.0 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (4.60.1)
Requirement already satisfied: kiwisolver>=1.3.1 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (1.4.9)
Requirement already satisfied: packaging>=20.0 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (25.0)
Requirement already satisfied: pillow>=8 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (11.3.0)
Requirement already satisfied: pyparsing>=2.3.1 in /usr/local/lib/python3.12/dist-packages (from matplotlib->catboost) (3.2.5)
Requirement already satisfied: tenacity>=6.2.0 in /usr/local/lib/python3.12/dist-packages (from plotly->catboost) (8.5.0)
Downloading catboost-1.2.8-cp312-cp312-manylinux2014_x86_64.whl (99.2 MB)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 99.2/99.2 MB 10.2 MB/s eta 0:00:00
Installing collected packages: catboost
Successfully installed catboost-1.2.8
```

```python


from catboost import CatBoostRegressor, Pool
from sklearn.model_selection import train_test_split
import numpy as np
from math import sqrt

VAL_SIZE = 0.2
SEED = 42

# --- X, y de partida (usa el mismo 'train' que tu red; sin la y) ---
y = train[TARGET].astype("float32").values
X = train.drop(columns=[TARGET]).copy()

# --- Alinear columnas entre train y test (evita KeyError) ---
common_cols = X.columns.intersection(test.columns)
X = X[common_cols].copy()
X_test_use = test[common_cols].copy()

# --- Detectar categóricas reales (solo las que existen en ambos) ---
cat_features = X.select_dtypes(include=["object", "category"]).columns.tolist()

# --- Convertir NaN de categóricas a string (CatBoost lo exige) ---
for c in cat_features:
    X[c] = X[c].astype("string").fillna("missing")
    X_test_use[c] = X_test_use[c].astype("string").fillna("missing")

# (Opcional) Si sospechas que algunas categóricas quedaron como numéricas codificadas:
# cat_features = [c for c in cat_features if c in X.columns]   # ya lo están por construcción

# --- Split ---
X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=VAL_SIZE, random_state=SEED
)

# --- Pools indicando las categóricas por NOMBRE (más cómodo con DataFrames) ---
train_pool = Pool(X_train, y_train, cat_features=cat_features)
val_pool   = Pool(X_val,   y_val,   cat_features=cat_features)

# --- Modelo minimal ---
cat_model = CatBoostRegressor(
    loss_function="RMSE",
    eval_metric="RMSE",
    random_seed=SEED,
    learning_rate=0.05,
    depth=6,
    iterations=2000,
    early_stopping_rounds=100,
    verbose=200
)

# --- Entrenamiento ---
cat_model.fit(train_pool, eval_set=val_pool)

# --- Evaluación ---
val_pred = cat_model.predict(val_pool)
mae = np.mean(np.abs(val_pred - y_val))
rmse = sqrt(np.mean((val_pred - y_val)**2))
print(f"[CatBoost VAL] MAE: {mae:,.2f}  |  RMSE: {rmse:,.2f}")

# --- Predicción sobre test ---
test_pool = Pool(X_test_use, cat_features=cat_features)
test_pred_cat = cat_model.predict(test_pool)
```

```text
0:	learn: 74973.8777361	test: 85277.4604579	best: 85277.4604579 (0)	total: 66.7ms	remaining: 2m 13s
200:	learn: 15806.3133629	test: 27578.1014119	best: 27578.1014119 (200)	total: 8.78s	remaining: 1m 18s
400:	learn: 11999.5947553	test: 26811.7518048	best: 26781.1021994 (388)	total: 16.6s	remaining: 1m 6s
600:	learn: 9328.5083983	test: 26533.0421827	best: 26532.7584112 (599)	total: 23.6s	remaining: 54.9s
800:	learn: 7556.9295746	test: 26410.9112728	best: 26401.7940620 (790)	total: 27.5s	remaining: 41.2s
Stopped by overfitting detector  (100 iterations wait)

bestTest = 26392.92028
bestIteration = 895

Shrink model to first 896 iterations.
[CatBoost VAL] MAE: 15,685.56  |  RMSE: 26,392.92
```
