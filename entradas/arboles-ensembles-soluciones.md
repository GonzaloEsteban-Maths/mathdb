<!-- notebook -->
# Notebook: Arboles_soluciones_actualizado

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1MpHiaPkGR0X1by4Q-K3rnLaeYAznca_P)*

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.datasets import fetch_openml
from sklearn.preprocessing import StandardScaler
from sklearn.preprocessing import OrdinalEncoder, OneHotEncoder
from sklearn.metrics import confusion_matrix, accuracy_score, roc_curve, auc, ConfusionMatrixDisplay,classification_report
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, plot_tree
import scipy.stats as stats
from sklearn.inspection import permutation_importance

from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
```

## Soluciones de árboles

### TAREA 1: Cargar y explorar los datos
Carga el dataset 

`from sklearn.datasets import fetch_openml`

`credit = fetch_openml(name='credit-g', version=1, as_frame=True)`

`X = credit.data`

`y = credit.target`

Este data set trata de información sobre tarjetas de crédito

Muestra las dimensiones del dataset, nombres de variables y tipos de datos.

Realiza un análisis exploratorio inicial: media, desviación típica, correlación entre variables, limpiar la base de datos, codificar variables, análisis de outlaiers.

Separa el conjunto de datos en 70% entrenamiento y 30% test.

```python
# Carga del dataset
credit = fetch_openml(name='credit-g', version=1, as_frame=True)
X = credit.data
y = credit.target
```

```python
# dimensiones
print(X.shape,y.shape)
```

```text
(1000, 20) (1000,)
```

```python
X.info()
```

```text
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 1000 entries, 0 to 999
Data columns (total 20 columns):
 #   Column                  Non-Null Count  Dtype   
---  ------                  --------------  -----   
 0   checking_status         1000 non-null   category
 1   duration                1000 non-null   int64   
 2   credit_history          1000 non-null   category
 3   purpose                 1000 non-null   category
 4   credit_amount           1000 non-null   int64   
 5   savings_status          1000 non-null   category
 6   employment              1000 non-null   category
 7   installment_commitment  1000 non-null   int64   
 8   personal_status         1000 non-null   category
 9   other_parties           1000 non-null   category
 10  residence_since         1000 non-null   int64   
 11  property_magnitude      1000 non-null   category
 12  age                     1000 non-null   int64   
 13  other_payment_plans     1000 non-null   category
 14  housing                 1000 non-null   category
 15  existing_credits        1000 non-null   int64   
 16  job                     1000 non-null   category
 17  num_dependents          1000 non-null   int64   
 18  own_telephone           1000 non-null   category
 19  foreign_worker          1000 non-null   category
dtypes: category(13), int64(7)
memory usage: 69.9 KB
```

```python
print(f"Las dimensiones del data set son {X.shape}")
print("No hay valores nulos")

descriptiva = X.describe().T
print(descriptiva[['mean','std']])

print("Análisis de outlaiers:")
scaler = StandardScaler()
sns.boxplot(scaler.fit_transform(X[descriptiva.index]))
plt.show()

print("Análisis de correlaciones")
mat_corr = X[descriptiva.index].corr()

sns.heatmap(mat_corr)
plt.show()
```

```text
Las dimensiones del data set son (1000, 20)
No hay valores nulos
                            mean          std
duration                  20.903    12.058814
credit_amount           3271.258  2822.736876
installment_commitment     2.973     1.118715
residence_since            2.845     1.103718
age                       35.546    11.375469
existing_credits           1.407     0.577654
num_dependents             1.155     0.362086
Análisis de outlaiers:
```

![Salida de la celda 7](entradas/arboles-ensembles/soluciones/celda7-1.png)

```text
Análisis de correlaciones
```

![Salida de la celda 7](entradas/arboles-ensembles/soluciones/celda7-2.png)

```python
# Convertir variable dicotómica con LabelEncoder (o map)
X['employment'] = X['employment'].map({'unemployed': 0 ,  '<1':0.5,'1<=X<4':2.5,'4<=X<7':5.5,'>=7':8.5}).astype(float)
X['checking_status'] = X['checking_status'].map({'no checking': -100 ,  '<0':0,'0<=X<200':100,'>=200':300}).astype(int)

onehot_encoder = OneHotEncoder(sparse_output=False) 
nominal_encoded = onehot_encoder.fit_transform(X[['credit_history']])
X['credit_history_1'] = nominal_encoded[:,0]
X['credit_history_2'] = nominal_encoded[:,1]
X['credit_history_3'] = nominal_encoded[:,2]
X['credit_history_4'] = nominal_encoded[:,3]
X['credit_history_5'] = nominal_encoded[:,4]
X = X.drop(columns = ['credit_history'])

nominal_encoded = onehot_encoder.fit_transform(X[['purpose']])
X['purpose_1'] = nominal_encoded[:,0]
X['purpose_2'] = nominal_encoded[:,1]
X['purpose_3'] = nominal_encoded[:,2]
X['purpose_4'] = nominal_encoded[:,3]
X['purpose_5'] = nominal_encoded[:,4]
X['purpose_6'] = nominal_encoded[:,5]
X['purpose_7'] = nominal_encoded[:,6]
X['purpose_8'] = nominal_encoded[:,7]
X['purpose_9'] = nominal_encoded[:,8]
X['purpose_10'] = nominal_encoded[:,9]
X = X.drop(columns = ['purpose'])


X['savings_status'] = X['savings_status'].map({'no known savings':-1,'<100': 50 ,  '100<=X<500':300,'500<=X<1000':750,'>=1000':1300}).astype(int)


nominal_encoded = onehot_encoder.fit_transform(X[['personal_status']])
X['personal_status_1'] = nominal_encoded[:,0]
X['personal_status_2'] = nominal_encoded[:,1]
X['personal_status_3'] = nominal_encoded[:,2]
X['personal_status_4'] = nominal_encoded[:,3]

X = X.drop(columns = ['personal_status'])

nominal_encoded = onehot_encoder.fit_transform(X[['property_magnitude']])
X['property_magnitude_1'] = nominal_encoded[:,0]
X['property_magnitude_2'] = nominal_encoded[:,1]
X['property_magnitude_3'] = nominal_encoded[:,2]
X['property_magnitude_4'] = nominal_encoded[:,3]


X = X.drop(columns = ['property_magnitude'])

nominal_encoded = onehot_encoder.fit_transform(X[['other_payment_plans']])
X['other_payment_plans_1'] = nominal_encoded[:,0]
X['other_payment_plans_2'] = nominal_encoded[:,1]
X['other_payment_plans_3'] = nominal_encoded[:,2]


X = X.drop(columns = ['other_payment_plans'])


ordinal_encoder = OrdinalEncoder(categories=[['none', 'co applicant','guarantor']])  
X['other_parties'] = ordinal_encoder.fit_transform(X[['other_parties']])

ordinal_encoder = OrdinalEncoder(categories=[['for free', 'rent', 'own']])  
X['housing'] = ordinal_encoder.fit_transform(X[['housing']])



ordinal_encoder = OrdinalEncoder(categories=[['unemp/unskilled non res', 'unskilled resident', 'skilled','high qualif/self emp/mgmt']])  
X['job'] = ordinal_encoder.fit_transform(X[['job']])

X['own_telephone'] = X['own_telephone'].map({'none':0,'yes':1 }).astype(int)
X['foreign_worker'] = X['foreign_worker'].map({'no':0,'yes':1 }).astype(int)


# Codificamos la variable predictora
y = pd.DataFrame(y)
y['class'] = y['class'].map({'bad':0,'good':1 }).astype(int)



### Separar en conjunto test y entrennamiento
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=12345)
```

### TAREA 2: Entrenar un árbol de clasificación base
1. Entrena un árbol de decisión con los parámetros por defecto (DecisionTreeClassifier()).
2. Visualiza el árbol con plot_tree() limitando a max_depth=3 para claridad.
3. Visualiza en un análisis de solapamiento las columnas utilizadas en la raíz y en los dos siguientes splits respecto de la variable ‘y’

```python
# Árbol con indice de Gini
clf_gini= DecisionTreeClassifier()

clf_gini.fit(X_train,y_train)

# Visualizar el árbol
plt.figure(figsize=(20, 10))
plot_tree(clf_gini, filled=True, feature_names=X.columns, max_depth=2)
plt.title("Árbol de Clasificación (CART) - Árbol Inicial Gini")
plt.show()
```

![Salida de la celda 10](entradas/arboles-ensembles/soluciones/celda10-1.png)

```python
# Generamos un def para hacer las graficas de solapamiento
# Función para calcular el % de solapamiento entre dos listas de valores
def solapamiento(data1, data2):
    kde1 = stats.gaussian_kde(data1)  # Curva suavizada del primer grupo
    kde2 = stats.gaussian_kde(data2)  # Curva suavizada del segundo grupo
    
    # Rango común de valores para comparar las dos curvas
    x = np.linspace(min(data1.min(), data2.min()), max(data1.max(), data2.max()), 1000)
    
    # Evaluar ambas curvas en ese rango
    y1 = kde1(x)
    y2 = kde2(x)
    
    # Calcular la zona que se solapan (área común bajo las curvas)
    area = np.trapz(np.minimum(y1, y2), x)
    
    return area * 100, x, y1, y2  # Devolver porcentaje y datos para graficar
```

```python
# Convertimos y a series

y = y['class']
```

```python
col = 'checking_status'
fraude = X[y==1][col].dropna()
no_fraude = X[y==0][col].dropna()
solap, x, y1, y2 = solapamiento(fraude, no_fraude)

# Mostrar resultado
print(f"{col}: {solap:.2f}% de solapamiento")

# Dibujar las curvas de densidad y la zona común
plt.figure()
plt.plot(x, y1, label='fraude')
plt.plot(x, y2, label='no_fraude')
plt.fill_between(x, np.minimum(y1, y2), color='gray', alpha=0.3)
plt.title(f"{col} - Solapamiento: {solap:.2f}%")
plt.xlabel(col)
plt.ylabel("Densidad")
plt.legend()
plt.tight_layout()
plt.plot([-50,-50],[0,0.006],'r--')
plt.show()
```

```text
checking_status: 55.94% de solapamiento
```

![Salida de la celda 13](entradas/arboles-ensembles/soluciones/celda13-1.png)

```python
col = 'other_payment_plans_2'
fraude = X[y==1][col].dropna()
no_fraude = X[y==0][col].dropna()
solap, x, y1, y2 = solapamiento(fraude, no_fraude)

# Mostrar resultado
print(f"{col}: {solap:.2f}% de solapamiento")

# Dibujar las curvas de densidad y la zona común
plt.figure()
plt.plot(x, y1, label='fraude')
plt.plot(x, y2, label='no_fraude')
plt.fill_between(x, np.minimum(y1, y2), color='gray', alpha=0.3)
plt.title(f"{col} - Solapamiento: {solap:.2f}%")
plt.xlabel(col)
plt.ylabel("Densidad")
plt.legend()
plt.tight_layout()
plt.plot([0.5,0.5],[0,3.5],'r--')
plt.show()
```

```text
other_payment_plans_2: 39.93% de solapamiento
```

![Salida de la celda 14](entradas/arboles-ensembles/soluciones/celda14-1.png)

```python
col = 'duration'
fraude = X[y==1][col].dropna()
no_fraude = X[y==0][col].dropna()
solap, x, y1, y2 = solapamiento(fraude, no_fraude)

# Mostrar resultado
print(f"{col}: {solap:.2f}% de solapamiento")

# Dibujar las curvas de densidad y la zona común
plt.figure()
plt.plot(x, y1, label='fraude')
plt.plot(x, y2, label='no_fraude')
plt.fill_between(x, np.minimum(y1, y2), color='gray', alpha=0.3)
plt.title(f"{col} - Solapamiento: {solap:.2f}%")
plt.xlabel(col)
plt.ylabel("Densidad")
plt.legend()
plt.tight_layout()
plt.plot([20.5,20.5],[0,0.045],'r--')
plt.show()
```

```text
duration: 80.24% de solapamiento
```

![Salida de la celda 15](entradas/arboles-ensembles/soluciones/celda15-1.png)

### TAREA 3: Evaluar el modelo base
1. Realiza predicciones sobre el conjunto de test.
2. Calcula la matriz de confusión, el porcentaje de acierto por clase y el porcentaje total.
3. Calcula y grafica la curva ROC y el AUC.

```python
# Predicciones y matriz de confusión
y_pred = clf_gini.predict(X_test)
ct = confusion_matrix(y_test, y_pred, labels=clf_gini.classes_)
print("Matriz de confusión:\n", ct)

# Acierto por grupos y total
group_accuracy = 100 * ct.diagonal() / ct.sum(axis=1)
total_accuracy = 100 * ct.diagonal().sum() / ct.sum()
print("Acierto por grupos (%):", group_accuracy)
print("Acierto total (%):", total_accuracy)

# Curva ROC
y_proba = clf_gini.predict_proba(X_test)[:, 1]
fpr, tpr, _ = roc_curve(y_test.astype(int), y_proba)
roc_auc = auc(fpr, tpr)

plt.figure()
plt.plot(fpr, tpr, label=f"ROC curve (AUC = {roc_auc:.2f})")
plt.plot([0, 1], [0, 1], "k--")
plt.xlabel("False Positive Rate")
plt.ylabel("True Positive Rate")
plt.title("Curva ROC")
plt.legend(loc="lower right")
plt.grid()
plt.show()
```

```text
Matriz de confusión:
 [[ 41  37]
 [ 47 175]]
Acierto por grupos (%): [52.56410256 78.82882883]
Acierto total (%): 72.0
```

![Salida de la celda 17](entradas/arboles-ensembles/soluciones/celda17-1.png)

### TAREA 4: Entrenar un árbol grande 
Entrenar un árbol que sufra de Overfitting. Es necesario para obtener las variables más importantes. No es necesario implementar la técnica de prunning.

**Indicación**: Para calcular la importacia es muy recomendable overfittear el árbol, sobre todo cuando queremos detectar el ruido dentro de nuestro datas


### TAREA 5: Analizar la importancia de las variables
Usando el árbol grande. Extrae las importancias de las variables (feature_importances_).

Muestra una tabla ordenada con las variables más importantes y su peso relativo (en porcentaje).

```python
# Como el arbol que entrené en la primera tarea ya esta overfitteado puedo seguir usandolo

importances = clf_gini.feature_importances_
importance_df = pd.DataFrame({
    "Variable": X.columns,
    "Importancia": importances,
    "Porcentaje": 100 * importances / importances.sum()
}).sort_values(by="Importancia", ascending=False)
print("\nImportancia de las variables (ordenadas):\n", importance_df.round(3))
```

```text

Importancia de las variables (ordenadas):
                   Variable  Importancia  Porcentaje
0          checking_status        0.163      16.331
8                      age        0.154      15.409
2            credit_amount        0.151      15.066
1                 duration        0.115      11.523
4               employment        0.055       5.467
7          residence_since        0.042       4.170
5   installment_commitment        0.033       3.274
9                  housing        0.028       2.770
19        credit_history_5        0.022       2.241
6            other_parties        0.020       1.964
3           savings_status        0.019       1.854
15        credit_history_1        0.018       1.842
11                     job        0.017       1.693
36    property_magnitude_3        0.015       1.496
34    property_magnitude_1        0.015       1.460
39   other_payment_plans_2        0.012       1.247
24               purpose_5        0.012       1.239
22               purpose_3        0.012       1.226
12          num_dependents        0.012       1.193
26               purpose_7        0.012       1.158
40   other_payment_plans_3        0.012       1.153
29              purpose_10        0.011       1.121
10        existing_credits        0.010       0.967
23               purpose_4        0.009       0.908
33       personal_status_4        0.009       0.870
32       personal_status_3        0.007       0.730
17        credit_history_3        0.005       0.528
20               purpose_1        0.004       0.440
30       personal_status_1        0.003       0.267
13           own_telephone        0.002       0.198
16        credit_history_2        0.002       0.195
14          foreign_worker        0.000       0.000
18        credit_history_4        0.000       0.000
21               purpose_2        0.000       0.000
25               purpose_6        0.000       0.000
27               purpose_8        0.000       0.000
28               purpose_9        0.000       0.000
31       personal_status_2        0.000       0.000
35    property_magnitude_2        0.000       0.000
38   other_payment_plans_1        0.000       0.000
37    property_magnitude_4        0.000       0.000
```

```python
importance_df = importance_df.sort_values('Importancia', ascending=False)
sns.barplot(data=importance_df, x='Importancia', y='Variable')
plt.tight_layout()
```

![Salida de la celda 20](entradas/arboles-ensembles/soluciones/celda20-1.png)

### TAREA 6: Solapamiento, importancias y primeras particiones
En la Tarea 5 obtuvisteis la importancia de las variables según el árbol grande. En esta tarea la vais a contrastar con dos cosas más: qué variables usa el árbol en sus primeras particiones (y con qué umbrales) y cuánto se solapan las dos clases (good / bad) en cada variable.

La pregunta de fondo es: ¿las variables que separan bien las clases son las mismas que el árbol considera importantes? Veréis que solo en parte, y tenéis que explicar por qué.

#### 6.1 Primeras particiones
Entrenad un árbol podado: DecisionTreeClassifier(max_depth=4, min_samples_leaf=20), o podad el árbol grande con ccp_alpha.

Mostrad los dos primeros niveles con export_text(arbol, feature_names=..., max_depth=2) y con plot_tree(..., max_depth=2).

Construid una tabla con la raíz y los dos nodos del segundo nivel: variable, umbral, número de muestras y Gini de cada nodo.

```python
# Entrenamos un arbol podado
# Primero calculamos los ccp_alphas del arbol
path = clf_gini.cost_complexity_pruning_path(X_train, y_train)
ccp_alphas, impurities = path.ccp_alphas, path.impurities

print(f"Número de alphas candidatos: {len(ccp_alphas)}")
print(f"Alpha mínimo: {ccp_alphas[0]:.5f}")
print(f"Alpha máximo: {ccp_alphas[-1]:.5f}")
```

```text
Número de alphas candidatos: 70
Alpha mínimo: 0.00000
Alpha máximo: 0.04846
```

```python
# Entrenamos un arbol para cada valor de alpha
clfs = []
for ccp_alpha in ccp_alphas:
    clf = DecisionTreeClassifier(random_state=0, ccp_alpha=ccp_alpha)
    clf.fit(X_train, y_train)
    clfs.append(clf)

print(
    "Number of nodes in the last tree is: {} with ccp_alpha: {:.5f}".format(
        clfs[-1].tree_.node_count, ccp_alphas[-1]
    )
)
```

```text
Number of nodes in the last tree is: 1 with ccp_alpha: 0.04846
```

```python
# eliminamos el arbol triviar y graficamos el numero de nodos y profundidad
# Eliminar el último árbol (1 solo nodo, inútil)
clfs       = clfs[:-1]
ccp_alphas = ccp_alphas[:-1]

node_counts = [clf.tree_.node_count for clf in clfs]
depth       = [clf.tree_.max_depth  for clf in clfs]

fig, ax = plt.subplots(2, 1, figsize=(8, 7))

ax[0].plot(ccp_alphas, node_counts, marker="o", drawstyle="steps-post")
ax[0].set_xlabel("alpha")
ax[0].set_ylabel("number of nodes")
ax[0].set_title("Number of nodes vs alpha")

ax[1].plot(ccp_alphas, depth, marker="o", drawstyle="steps-post")
ax[1].set_xlabel("alpha")
ax[1].set_ylabel("depth of tree")
ax[1].set_title("Depth vs alpha")

fig.tight_layout()
plt.show()
```

![Salida de la celda 25](entradas/arboles-ensembles/soluciones/celda25-1.png)

```python
# Validamos con test para escoger el mejor alhpha
train_scores = [clf.score(X_train, y_train) for clf in clfs]
test_scores  = [clf.score(X_test,  y_test)  for clf in clfs]

fig, ax = plt.subplots(figsize=(8, 4))
ax.set_xlabel("alpha")
ax.set_ylabel("accuracy")
ax.set_title("Accuracy vs alpha for training and testing sets")
ax.plot(ccp_alphas, train_scores, marker="o", label="train", drawstyle="steps-post")
ax.plot(ccp_alphas, test_scores,  marker="o", label="test",  drawstyle="steps-post")
ax.legend()
plt.tight_layout()
plt.show()
```

![Salida de la celda 26](entradas/arboles-ensembles/soluciones/celda26-1.png)

```python
import numpy as np

best_idx   = np.argmax(test_scores)
best_alpha = ccp_alphas[best_idx]
best_clf   = clfs[best_idx]

print(f"Mejor ccp_alpha : {best_alpha:.5f}")
print(f"Nodos           : {best_clf.tree_.node_count}")
print(f"Profundidad     : {best_clf.tree_.max_depth}")
print(f"Train accuracy  : {best_clf.score(X_train, y_train):.4f}")
print(f"Test  accuracy  : {best_clf.score(X_test,  y_test):.4f}")
```

```text
Mejor ccp_alpha : 0.01316
Nodos           : 3
Profundidad     : 1
Train accuracy  : 0.6829
Test  accuracy  : 0.7400
```

```python
# mostramos el arbol
# Visualizar el árbol
plt.figure(figsize=(20, 10))
plot_tree(best_clf, filled=True, feature_names=X.columns)
plt.title("Árbol de Clasificación (CART) - Árbol podado")
plt.show()
```

![Salida de la celda 28](entradas/arboles-ensembles/soluciones/celda28-1.png)

```python
# Sacamos la información a una tabla

t = best_clf.tree_

i = 0  # índice del nodo

variable = []
umbral = []
n_muestras = []
impureza = []

for i  in np.arange(2):
    variable.append(X.columns[t.feature[i]])   # en hojas t.feature[i] == -2
    umbral.append(t.threshold[i])
    n_muestras.append(t.n_node_samples[i])
    impureza.append(t.impurity[i])

tabla = pd.DataFrame([variable ,
                    umbral ,
                    n_muestras,
                    impureza ],index = ['variable' ,
                    'umbral' ,
                    'n_muestras',
                    'impureza' ]).T

tabla
```

```text
                variable umbral n_muestras  impureza
0        checking_status  -50.0        700  0.433127
1  other_payment_plans_2   -2.0        275  0.216701
```

#### 6.2 Solapamiento de todas las variables
Calculad el solapamiento entre clases para todas las variables, no solo para unas pocas elegidas a mano.

Variables continuas (más de 10 valores distintos): área común bajo las dos curvas KDE, como en el ejemplo de solapamiento.

Variables discretas, ordinales y dummies: suma, para cada valor, del mínimo de las dos proporciones. Podéis usar esta función:

```python
def solapamiento_discreto(a, b):
    p = a.value_counts(normalize=True)
    q = b.value_counts(normalize=True).reindex(p.index, fill_value=0)
    return 100 * np.minimum(p, q).sum()
```
Explicad en una frase por qué no tiene sentido aplicar una KDE a checking_status o a una dummy. Nota: con NumPy 2 usad np.trapezoid en lugar de np.trapz.

```python
def solapamiento_discreto(a, b):
    p = a.value_counts(normalize=True)
    q = b.value_counts(normalize=True).reindex(p.index, fill_value=0)
    return 100 * np.minimum(p, q).sum()
```

```python
columnas_numericas = [
    col
    for col in X.select_dtypes(include="number").columns
    if not X[col].dropna().isin([0, 1]).all()
]

solapamientos = []
for i in columnas_numericas:
    for j in columnas_numericas:        
        if i != j:
            # Calcuamos el solapamiento
            solap, x, y1, y2 = solapamiento(X[i], X[j])

            solapamientos.append([i,j,solap])

columnas_categoricas = X.columns[~X.columns.isin(columnas_numericas)]

solapamientos_cat = []
for i in columnas_categoricas:
    for j in columnas_categoricas:        
        if i != j:
            # Calcuamos el solapamiento
            solap = solapamiento_discreto(X[i], X[j])

            solapamientos_cat.append([i,j,solap])
```

```python
tabla_numericas = pd.DataFrame(
    solapamientos,
    columns=["Variable 1", "Variable 2", "Solapamiento (%)"]
).sort_values("Solapamiento (%)", ascending=False)

tabla_categoricas = pd.DataFrame(
    solapamientos_cat,
    columns=["Variable 1", "Variable 2", "Solapamiento (%)"]
).sort_values("Solapamiento (%)", ascending=False)

display(tabla_numericas.round(2))
display(tabla_categoricas.round(2))
```

```text
                 Variable 1              Variable 2  Solapamiento (%)
118                 housing                     job             82.02
141                     job                 housing             82.02
66   installment_commitment         residence_since             65.48
89          residence_since  installment_commitment             65.48
2           checking_status          savings_status             62.79
..                      ...                     ...               ...
104                     age                 housing              0.00
79            other_parties                     age              0.00
102                     age           other_parties              0.00
107                     age          num_dependents              0.00
152          num_dependents                     age              0.00

[156 rows x 3 columns]
            Variable 1         Variable 2  Solapamiento (%)
495  personal_status_2          purpose_3             100.0
332          purpose_6          purpose_2             100.0
227          purpose_2          purpose_6             100.0
260          purpose_3  personal_status_2             100.0
488  personal_status_2   credit_history_1              99.9
..                 ...                ...               ...
217          purpose_2     foreign_worker               4.9
34      foreign_worker          purpose_2               4.9
38      foreign_worker          purpose_6               4.9
41      foreign_worker          purpose_9               4.6
406          purpose_9     foreign_worker               4.6

[756 rows x 3 columns]
```

#### 6.3 Tabla comparativa
Construid un DataFrame con una fila por variable y estas columnas:
* MDI podado: feature_importances_ del árbol podado.
* MDI grande: feature_importances_ del árbol grande de la Tarea 4.
* Permutación: permutation_importance del árbol podado sobre test, con scoring="roc_auc" y n_repeats=30.
* Solapamiento (%) del apartado 6.2 y Separación = 100 − solapamiento.
* Nivel: primer nivel del árbol podado en que aparece la variable (vacío si no aparece).


Después:
- Ordenad la tabla por MDI del árbol grande y por separación. ¿Qué variables aparecen arriba en las dos?
- Calculad la correlación de Spearman entre MDI podado, MDI grande, permutación y separación.
- Identificad las variables con MDI alta en el árbol grande pero poca separación. ¿Qué tipo de variables son?

Preguntas de reflexión
- ¿Por qué la variable de la raíz no es necesariamente la que tiene menos solapamiento?
- ¿Por qué una variable con mucho solapamiento puede tener una MDI alta?
- Si dos variables estuvieran muy correlacionadas, ¿qué esperaríais ver en su solapamiento, en su MDI y en su importancia por permutación?
¿Qué información da el solapamiento que no da ninguna importancia? ¿Y al revés?

```python
# Vamos a por la tabla
importances = clf_gini.feature_importances_
tabla_comparativa = pd.DataFrame({
    "Variable": X.columns,
    "MDI grande": importances}
)

tabla_comparativa['MDI podado'] = best_clf.feature_importances_

resultado = permutation_importance(
    clf_gini,
    X_test,
    y_test,
    scoring="roc_auc",  # Para clasificación
    n_repeats=10,
    random_state=42,
    n_jobs=-1
)


tabla_comparativa['PDI']=resultado['importances_mean']
display(tabla_comparativa)
```

```text
                  Variable  MDI grande  MDI podado       PDI
0          checking_status    0.163313         1.0  0.069699
1                 duration    0.115233         0.0  0.052270
2            credit_amount    0.150661         0.0  0.046327
3           savings_status    0.018544         0.0  0.008870
4               employment    0.054666         0.0  0.000312
5   installment_commitment    0.032737         0.0  0.027737
6            other_parties    0.019636         0.0 -0.005856
7          residence_since    0.041699         0.0 -0.003621
8                      age    0.154089         0.0  0.006046
9                  housing    0.027695         0.0  0.006653
10        existing_credits    0.009675         0.0  0.001126
11                     job    0.016931         0.0 -0.008385
12          num_dependents    0.011925         0.0  0.005163
13           own_telephone    0.001979         0.0  0.004141
14          foreign_worker    0.000000         0.0  0.000000
15        credit_history_1    0.018418         0.0  0.008316
16        credit_history_2    0.001952         0.0  0.008039
17        credit_history_3    0.005277         0.0  0.000000
18        credit_history_4    0.000000         0.0  0.000000
19        credit_history_5    0.022412         0.0  0.003794
20               purpose_1    0.004398         0.0  0.000000
21               purpose_2    0.000000         0.0  0.000000
22               purpose_3    0.012257         0.0 -0.001351
23               purpose_4    0.009083         0.0 -0.000381
24               purpose_5    0.012387         0.0 -0.003586
25               purpose_6    0.000000         0.0  0.000000
26               purpose_7    0.011581         0.0  0.003084
27               purpose_8    0.000000         0.0  0.000000
28               purpose_9    0.000000         0.0  0.000000
29              purpose_10    0.011214         0.0  0.006202
30       personal_status_1    0.002675         0.0  0.001299
31       personal_status_2    0.000000         0.0  0.000000
32       personal_status_3    0.007298         0.0 -0.008108
33       personal_status_4    0.008702         0.0 -0.004002
34    property_magnitude_1    0.014597         0.0  0.011227
35    property_magnitude_2    0.000000         0.0  0.000000
36    property_magnitude_3    0.014958         0.0 -0.007138
37    property_magnitude_4    0.000000         0.0  0.000000
38   other_payment_plans_1    0.000000         0.0  0.000000
39   other_payment_plans_2    0.012474         0.0  0.010742
40   other_payment_plans_3    0.011534         0.0 -0.002079
```

### Tarea 9: (Avanzado) Análisis de la relevancia de la clusterización.
Imagina que trabajas en un banco y te han pedido que analices los datos, para decidir sobre que grupo de clientes deberíamos lanzar una campaña telefónica, los datos son limitados, por lo que decides usar un análisis de clústeres para segmentar los datos.

Usa la técnica de k-means junto con el indice de siluetea para decidir el número óptimo de clústeres.

Usa las técnicas anteriores para decidir razonadamente si existe algún mejor etiquetado que el etiquetado obtenido por k-means.

Determina razonadamente que tipo de clientes deberían de recibir la llamada telefónica.

```python
# Nombres de las variables numéricas originales, sin incluir dummies
cols_numericas = credit.data.select_dtypes(include="number").columns

# Seleccionar esas columnas de tus datos ya codificados
X_train_num = X_train.loc[:, cols_numericas]
X_test_num = X_test.loc[:, cols_numericas]

# Escalar
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train_num)
X_test_scaled = scaler.transform(X_test_num)
```

```python
# Probar distintos valores de k
scores = {}


max_k =30

for k in range(2, max_k + 1):
    modelo = KMeans(n_clusters=k, random_state=42, n_init=10)
    etiquetas = modelo.fit_predict(X_train_scaled)

    scores[k] = silhouette_score(X_train_scaled, etiquetas)

plt.plot(list(scores.keys()), list(scores.values()), '--b')
plt.xlabel('Número de clusters (k)')
plt.ylabel('Índice de silueta')
plt.xticks(list(scores.keys()))
plt.show()

mejor_k = max(scores, key=scores.get)

print(f"Mejor k: {mejor_k}")
print(f"Índice de silueta: {scores[mejor_k]:.4f}")
```

![Salida de la celda 38](entradas/arboles-ensembles/soluciones/celda38-1.png)

```text
Mejor k: 5
Índice de silueta: 0.2671
```

```python
modelo_final = KMeans(
    n_clusters=mejor_k, random_state=42, n_init=20
)

clusters_train = modelo_final.fit_predict(X_train_scaled)
clusters_test = modelo_final.predict(X_test_scaled)

# Añadir el cluster a una copia de X, conservando toda tu codificación
X_con_cluster = X.copy()

X_con_cluster.loc[X_train.index, "cluster"] = clusters_train
X_con_cluster.loc[X_test.index, "cluster"] = clusters_test
```
