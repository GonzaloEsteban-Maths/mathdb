<!-- notebook -->
# Notebook: RNA_No_Supervisadas

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1-mzSpt_sLF3PDf5mRoEi4htnhVl1njql)*

## Redes Neuronales No Supervisadas y Semi - Supervisadas

## 1. Aprendizaje no supervisado
El aprendizaje no supervisado es un tipo de machine learning que ocurre cuando tenemos un conjunto de datos en el que solo tenemos features $X = \{X_{ji}\}$ pero no etiquetas $y_j$.

A lo largo de este tema veremos dos tipos distintos de aprendizaje no spuervisado:

  - Clustering
  - Reducción de dimensiones
  
La reducción de dimensiones es una técnica que usaremos a menudo cuando tengamos conjuntos de datos con muchas dimensiones. Por ejemplo, si tenemos un conjunto de documentos sin etiquetar, en lugar de utilizar un Bag of Words con todas las palabras como features potenciales, quizá querramos desarrollar una lista mas corta de palabras que sean relevantes para el problema que estemos tratando de resolver. De manera análoga, en el caso de las imagenes, cuando tenemos una imagen de tan solo 100x100, esto nos deja 10,000 features, estas serán redundates y necesitamos reducir la dimensionalidad del problema.

En cuanto al clustering, de manera similar a lo anterior, quizá tenemos un conjunto de datos sin etiquetar pero que nos gustaría agrupar en aquellos que sean similares, por ejemplo:

  - Agrupar genes y proteinas que tienen funciones similares.
  - Agrupar valores bursatiles con fluctiaciones similares.
  
El clustering no es clasificiación, puesto que no hay una respuesta correcta. Por el contrario, tenemos un conjunto de algoritmos y metricas que podemos usar para tener una idea de la bondad del cluster.

### 2. ¿Qué son las redes neuronales no supervisadas?

Las redes neuronales no supervisadas permiten **descubrir patrones o grupos en los datos** sin que tengamos etiquetas previas.

- **Redes de aprendizaje competitivo**
- **Mapas autoorganizados (SOM)**

Estos dos modelos nos sirven para realizar conglomerados y reducir la dimensionalidad de una muestra. Se parecen mucho entre ellos ya que usan una red neuronal competitiva.

```python
# Librerías básicas
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
from sklearn.cluster import KMeans
import pandas as pd
import seaborn as sns
```

### 3. Aprendizaje competitivo básico


**Ejercicio**:
Utilizando el siguiente codigo, implementa a mano la regla de aprendizaje competitivo. No utilizes ninguna condición de parada, simplemente itera la regla 200 veces.

```python
# Datos y pesos iniciales
np.random.seed(0)
X = np.random.rand(100, 2)
W = np.random.rand(5, 2)*0.1

plt.scatter(X[:, 0], X[:, 1], label='Datos')
plt.scatter(W[:, 0], W[:, 1], c='red', label='Neuronas (pesos)')
plt.title("Antes del aprendizaje")
plt.legend()
plt.show()
```

![Salida de la celda 7](entradas/rna-no-supervisadas/notebook/celda7-1.png)

**Ejercicio**: Implementa una clústerización de partición usando el resultado del aprendizaje competitivo.

**Ejercicio Avanzado**: Genera un conjunto de datos que tenga mas de 5 columnas, reduce su dimensionalidad usando una red neuronal de aprendizaje competitivo.

### 4. K-means
Para aprendizaje no supervisado, vamos a asumir un conjunto de vectores $x_j$ que corresponden a las fila de una matriz de datos. Los algoritmos de clustering agrupan los datos, asignando cada fila a un cluster o grupo, de tal modo que las filas que comparten grupo son mas parecidas entre si de los que lo son de las que pertenecen a otro grupo distinto.

El algoritmo de k-means es el algoritmo más usado en la clústerización, es muy parecido a una red neuronal competitiva, ya que ambos intentan minimzar la función de distorsión tambien conocida como Liapunov.

```python
# Datos artificiales
# X, _ = make_blobs(n_samples=100, centers=3, random_state=42)
X = np.random.rand(100, 2)
# Visualización inicial
plt.scatter(X[:, 0], X[:, 1], c='gray')
plt.title("Puntos sin clasificar")
plt.show()
```

![Salida de la celda 14](entradas/rna-no-supervisadas/notebook/celda14-1.png)

```python
# Aplicamos K-medias
kmeans = KMeans(n_clusters=3, random_state=42)
kmeans.fit(X)

# Visualizamos el resultado
plt.scatter(X[:, 0], X[:, 1], c=kmeans.labels_, cmap='viridis')
plt.scatter(kmeans.cluster_centers_[:, 0], kmeans.cluster_centers_[:, 1], s=200, c='red', marker='X')
plt.title("Agrupamiento con K-medias")
plt.show()
```

![Salida de la celda 15](entradas/rna-no-supervisadas/notebook/celda15-1.png)

## 5. Métricas de clústering

Una vez tenemos las filas agrupadas, debemos conocer como de buena ha sido esta agrupación, por lo que tenemos que usar algún tipo de métrica, independientemente de que estemos en aprendizaje no supervisado y no haya datos reales.

Vamos a presentar dos métricas comunes para clustering:

  - __Inertia (Inercia)__: Podemos pensar en ella como una suma de cuadrados dentro del cluster
  - __Silhouette__: Un coefiente que mide como de bien definidos estan tus clusters.
  
  
De las dos métricas, __Inertia__ es la mas sencilla, esta basada en el segundo momento de cada cluster (similar a la energia potencial en fisica):

Donde $\mu_k$ es la media de todas las filas en un cluster $k$, i.e. Para todos los elementos $X_{j \cdot} \in C_k$,

$$\mu_k = \frac{1}{|C_k|} \sum_{X_{j \cdot} \in C_k} X_{j \cdot}.$$

Definimos Inertia como la suma de la inercia o el segundo momento de cada cluster:

$$\sum_k \frac{1}{|C_k|} \sum_{X_{j \cdot} \in C_k} \| X_{j \cdot} - \mu_k\|^2_2\,.$$

En el caso de __Silhouette__, calculamos el coeficiente como:

$$ \frac{b-a}{\max(a, b)}\,. $$

Donde $a_j$ es la distancia media entre un punto $X_{j \cdot}$ con el resto de puntos en el mismo cluster $C_k$ , y $b_j$ es la distancia media entre $X_{j \cdot}$ y el resto de puntos en el cluster mas cercano $C_k'$.

Si tuviesemos valores etiquetados o _"ground truth"_, podríamos usar otro tipo de métricas como __Mutual Information (Informacion mutua)__, pero como nos queremos centrar en el caso de aprendizaje __NO__ supervisado, vamos a omitir este tipo de métricas.

Existen varias metricas de clustering, para mas información, ventajas y desventajas de las mismas: [Scikit Learn - Clustering Metrics](http://scikit-learn.org/stable/modules/clustering.html#clustering-evaluation).

Preguntas:
  - ¿Para un numero fijo de puntos, como escalan las métricas con el numero de clusters? **Usa codigo para responder a la pregunta, utiliza métricas como el indice de silueta o el índice CH o este nuevo índice de Inercia**.
  - ¿Cual es el numero "correcto" de clusters [en este ejemplo](http://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_silhouette_analysis.html#example-cluster-plot-kmeans-silhouette-analysis-py)?

**Ejercicio**:


* Implementa el algoritmo  k-means y usa el el índice de silueta para determinar el mejor conjunto. Al igual que en el anterior enlace sobre el siguiente conjunto de datos.

### 6. Gaussian Mixture

Podemos generalizar lo aprendido en K-Means de la siguente manera:

 1. En lugar de que cada punto pertenezca estrictamente a un cluster, este tiene una probabilidad de pertenencia
 2. En lugar de tener $\mu_k$ como grado de libertad, tendremos el par $(\mu_k, \Sigma_k)$

Cada $X_{j\cdot}$ es del tipo $k$ con una probabilidad proporcinal a:

$$ p_k \exp \left( \frac{1}{2} (X_{j\cdot} - \mu_k) \cdot \Sigma_k^{-1}(X_{j\cdot} - \mu_k) \right) $$

Donde $p_k > 0$ es una constante de proporcionalidad.

```python
from sklearn import cluster, mixture, datasets, metrics
import pandas as pd
import matplotlib.pyplot as plt

# Usamos el dataset California Housing
california = datasets.fetch_california_housing()
X = pd.DataFrame(california.data, columns=california.feature_names)
y = pd.Series(california.target)

# Ajustamos los modelos
gm_clf = mixture.GaussianMixture(n_components=3, covariance_type='diag', random_state=42).fit(X)
kmeans_clf = cluster.KMeans(n_clusters=3, random_state=42).fit(X)

# Calcular la puntuación de silueta
results = pd.DataFrame([
    ("GaussianMixture", metrics.silhouette_score(X, gm_clf.predict(X), metric='euclidean')),
    ("KMeans", metrics.silhouette_score(X, kmeans_clf.labels_, metric='euclidean'))
], columns=["Model", "Silhouette"])

# Mostrar gráfico
results.plot(x="Model", y="Silhouette", kind="bar", legend=False)
plt.title("Silhouette Score por Modelo")
plt.ylabel("Silhouette Score")
plt.tight_layout()
plt.show()
```

![Salida de la celda 24](entradas/rna-no-supervisadas/notebook/celda24-1.png)

**Ejercicios**:


*   Accede a las probabilidades que devuelve gaussian mixture, termina de realizar el análisis de clústering.

```
gm_clf.predict_proba(X)
```

* ¿Cuáles son las variables más significativas para el modelo?, ¿Se te ocurre una forma de gráficar esta información?.

### 7. Mapas autoorganizados (SOM)

```python
from sklearn.datasets import make_blobs
from sklearn.preprocessing import MinMaxScaler
import numpy as np
import matplotlib.pyplot as plt

# Generar datos de ejemplo
X, y = make_blobs(n_samples=300, centers=4, n_features=2, random_state=42)
X = MinMaxScaler().fit_transform(X)  # Normalizar los datos entre 0 y 1

# Parámetros del SOM
grid_x, grid_y = 10, 10
learning_rate = 0.5
sigma = 1.5
n_iterations = 100

# Inicializar pesos aleatorios en [0, 1]
weights = np.random.rand(grid_x, grid_y, 2)

# Coordenadas de cada nodo en la rejilla
coords = np.array([(i, j) for i in range(grid_x) for j in range(grid_y)]).reshape((grid_x, grid_y, 2))

# Función de distancia euclídea
def euclidean(a, b):
    return np.linalg.norm(a - b)

# Visualización Previa
fig, ax = plt.subplots(figsize=(8, 6))
ax.set_title("SOM Sin entrenar: mapa de nodos vs datos")
ax.scatter(X[:, 0], X[:, 1], alpha=0.5, label="Datos de entrada")
for i in range(grid_x):
    for j in range(grid_y):
        w = weights[i, j]
        ax.plot(w[0], w[1], 'ro')  # Nodo
        # Conexiones con vecinos
        if i+1 < grid_x:
            ax.plot([w[0], weights[i+1, j][0]], [w[1], weights[i+1, j][1]], 'r-', linewidth=0.5)
        if j+1 < grid_y:
            ax.plot([w[0], weights[i, j+1][0]], [w[1], weights[i, j+1][1]], 'r-', linewidth=0.5)

ax.legend()
plt.grid(True)
plt.show()

# Entrenamiento del SOM
for t in range(n_iterations):
    for x in X:
        # Encontrar el BMU
        bmu_idx = np.argmin(np.linalg.norm(weights - x, axis=2))
        bmu_idx = np.unravel_index(bmu_idx, (grid_x, grid_y))

        # Actualizar pesos de BMU y vecinos
        for i in range(grid_x):
            for j in range(grid_y):
                dist_to_bmu = euclidean(np.array([i, j]), np.array(bmu_idx))
                if dist_to_bmu <= sigma:
                    influence = np.exp(-(dist_to_bmu**2) / (2 * sigma**2))
                    weights[i, j] += learning_rate * influence * (x - weights[i, j])

# Visualización final
fig, ax = plt.subplots(figsize=(8, 6))
ax.set_title("SOM entrenado: mapa de nodos vs datos")
ax.scatter(X[:, 0], X[:, 1], alpha=0.5, label="Datos de entrada")
for i in range(grid_x):
    for j in range(grid_y):
        w = weights[i, j]
        ax.plot(w[0], w[1], 'ro')  # Nodo
        # Conexiones con vecinos
        if i+1 < grid_x:
            ax.plot([w[0], weights[i+1, j][0]], [w[1], weights[i+1, j][1]], 'r-', linewidth=0.5)
        if j+1 < grid_y:
            ax.plot([w[0], weights[i, j+1][0]], [w[1], weights[i, j+1][1]], 'r-', linewidth=0.5)

ax.legend()
plt.grid(True)
plt.show()
```

![Salida de la celda 27](entradas/rna-no-supervisadas/notebook/celda27-1.jpg)

![Salida de la celda 27](entradas/rna-no-supervisadas/notebook/celda27-2.png)

**Ejercicio**:


*   Cambia el valor de $\eta$ y haz que se actualize con el tiempo
*   Cambia el valor de $h_{i,j}(t)$.

## 8. Aplicaciones y usos de SOM
La principal utilidad de los Mapas Autoorganizados (Self-Organizing Maps, SOM) es la reducción de dimensionalidad y visualización de datos complejos en espacios de baja dimensión (generalmente en 2D), preservando la topología de los datos originales. Es decir, permiten representar datos multidimensionales de forma que patrones, agrupaciones o relaciones sean más fácilmente comprensibles visualmente.

Algunas aplicaciones comunes incluyen:



*   Clustering no supervisado
*  Análisis exploratorio de datos
* Detección de patrones y anomalías
* Compresión de datos
* Preprocesamiento para algoritmos supervisados

**Es muy recomendable que visitéis el siguiente enlace, para comprender mejor esta nueva librería**
[Documentacion minisom en Español](https://www.datacamp.com/es/tutorial/self-organizing-maps)

Un pequeño problema que tenemos en python es que la librería que se utiliza para hacer los mapas autoorganizados es una "caja negra", hay algunas opciones que no se pueden tocar como la funcion $h_{i,j}(t)$ y la funcion $σ(t)$, que mientras en R se pueden definir como funciones que dependen del número de iteraciones aquí debe ser una cte. En R contamos con la librería supersom que permite ajustar todos estos parámetros de una forma mucho más fina.

```python
!pip install minisom
```

```text
Collecting minisom
  Downloading minisom-2.3.5.tar.gz (12 kB)
  Preparing metadata (setup.py) ... done
Building wheels for collected packages: minisom
  Building wheel for minisom (setup.py) ... done
  Created wheel for minisom: filename=MiniSom-2.3.5-py3-none-any.whl size=12031 sha256=2836ddaf2a7ea36a70b52e38a017cb5c953b92638f8913dc492eea8321f86aeb
  Stored in directory: /root/.cache/pip/wheels/0f/8c/a4/5b7aa56fa6ef11d536d45da775bcc5a2a1c163ff0f8f11990b
Successfully built minisom
Installing collected packages: minisom
Successfully installed minisom-2.3.5
```

#### Ejemplo de Clústering no supervisado

```python
from minisom import MiniSom
from sklearn.datasets import load_wine
from sklearn.preprocessing import MinMaxScaler
import matplotlib.pyplot as plt
import numpy as np

# Cargar datos
data = load_wine()
X = data.data
y = data.target

# Normalizar
scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X)

# Inicializar SOM
som = MiniSom(x=10, y=10, input_len=X.shape[1], sigma=1.0, learning_rate=0.5)
som.random_weights_init(X_scaled)
som.train_random(X_scaled, num_iteration=1000)

# Visualizar mapa de distancias (U-Matrix)
plt.figure(figsize=(10, 10))
plt.pcolor(som.distance_map().T, cmap='bone_r')  # mapa de distancias entre nodos
plt.colorbar(label='Distancia')

# Superponer etiquetas
markers = ['o', 's', 'D']  # un marcador por clase
colors = ['r', 'g', 'b']
for i, x in enumerate(X_scaled):
    w = som.winner(x)
    plt.plot(w[0] + 0.5, w[1] + 0.5,
             markers[y[i]], markerfacecolor='None',
             markeredgecolor=colors[y[i]], markersize=12, markeredgewidth=2)

plt.title("Clusters formados por el SOM (U-Matrix + clases)")
plt.grid()
plt.show()
```

![Salida de la celda 34](entradas/rna-no-supervisadas/notebook/celda34-1.png)

```python

# Obtener coordenadas de las neuronas ganadoras
w_x, w_y = zip(*[som.winner(x) for x in X_scaled])
w_x = np.array(w_x)
w_y = np.array(w_y)

# Colores y etiquetas
colors = ['r', 'g', 'b']
labels_wine = ['Clase 0', 'Clase 1', 'Clase 2']

# Graficar
plt.figure(figsize=(8, 8))
plt.pcolor(som.distance_map().T, cmap='gist_yarg', alpha=0.2)
plt.colorbar(label='Distancia')

# Añadir puntos con desplazamiento aleatorio para evitar solapamiento
for c in np.unique(y):
    idx = y == c
    plt.scatter(w_x[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * 0.8,
                w_y[idx] + 0.5 + (np.random.rand(np.sum(idx)) - 0.5) * 0.8,
                s=50,
                c=colors[c],
                label=labels_wine[c])

plt.legend(loc='upper right')
plt.title("Distribución de los datos sobre el SOM con desplazamiento aleatorio")
plt.grid()
plt.show()
```

![Salida de la celda 35](entradas/rna-no-supervisadas/notebook/celda35-1.png)

Una pregunta razonable aquí sería, "Entiendo que los SOM son utiles a la hora de representar los datos en dos variables y me da una comprensión global del conjunto de datos y de cual es la distancia entre ellos a partir de este mallado topológico, pero esto no nos está sirviendo para hacer el clústering". Bueno pues tendrías razón, pero podríamos tomar cada neurona ganadora como un clúster y nos serviría como un etiquetado, o simplemente podríamos aplicar k-means sobre los pesos de las neuronas y clústerizar estas.

**Ejercicio**: Añade al dataset un etiquetado a tú elección, puedes codificar las coordenadas topológicas, puede ser una doble etiqueta de las coordenadas o un etiquetado k-means sobre los pesos

#### Análisis exploratorio

A parte de las anteriores visualizaciones que hemos hecho, podemos incluir un tipo de visualización que se llama: *component plane*, esta es una visualización muy poderosa que permite al usuario observar que zona esta influyendo más sobre el SOM.

```python
feature_names = data.feature_names

# Visualizar mapas de componentes (uno por variable)
plt.figure(figsize=(15, 15))
for i, feature in enumerate(feature_names):
    plt.subplot(4, 4, i+1)
    plt.title(feature)
    weights = som.get_weights()[:, :, i]
    plt.imshow(weights, cmap='plasma')
    plt.colorbar()
    plt.xticks([])
    plt.yticks([])
plt.tight_layout()
plt.show()
```

![Salida de la celda 41](entradas/rna-no-supervisadas/notebook/celda41-1.png)

#### Detección de Anomalías

Los mapas auto-organizados permiten detectar anomalías de la misma forma que podría hacerlo una red neuronal competitiva.

Voy a dejar dos enfoques igualmente validos:

*   Si la distancia de una observación a su neurona ganadora, es especialmente alta -> Anomalía
*   Si se desea escoger un número determinado de los representantes de clase más "puros", y los lugares que ocupan dentro del mapa topológico, se pueden expulsar un número $n$, de las observaciones más alejadas de su neurona ganadora.

```python
# Calcular distancias entre cada muestra y su neurona ganadora
distances = np.array([np.linalg.norm(x - som.get_weights()[som.winner(x)]) for x in X_scaled])

# Establecer umbral de anomalía (ejemplo: percentil 95)
threshold = np.percentile(distances, 95)
anomalies = distances > threshold

# Visualizar
plt.figure(figsize=(8, 5))
plt.hist(distances, bins=30, alpha=0.7, label="Distancias")
plt.axvline(threshold, color='r', linestyle='--', label="Umbral de anomalía (95%)")
plt.xlabel("Distancia al nodo ganador")
plt.ylabel("Frecuencia")
plt.legend()
plt.title("Detección de anomalías con SOM")
plt.show()

# Mostrar índices de anomalías detectadas
print("Índices de anomalías:", np.where(anomalies)[0])
```

![Salida de la celda 43](entradas/rna-no-supervisadas/notebook/celda43-1.png)

```text
Índices de anomalías: [ 13  74 105 110 123 130 146 151 152]
```

#### Compresión de datos

Podemos representar cada vector de datos (observación) por su neurona ganadora, lo cual:

* Reduce la dimensionalidad de muchas variables a una coordenada en el mapa.( si es bidimensional seran dos variables, o si codificas el mapa una).

* Agrupa datos similares en la misma neurona.

* Sirve como una forma de “cuantización” o codificación discreta del espacio de entrada.

* Esto es útil para sistemas con limitaciones de almacenamiento o transmisión, o como preprocesamiento para otros modelos.

```python
# Codificar datos: neurona ganadora para cada muestra
compressed = np.array([som.winner(x) for x in X_scaled])

# Convertir coordenadas (x, y) a un único índice (compresión más sencilla)
index_map = {pos: i for i, pos in enumerate(set(tuple(c) for c in compressed))}
compressed_ids = np.array([index_map[tuple(c)] for c in compressed])

# Mostrar compresión
print("Vector original (13 dimensiones):", X_scaled[0])
print("Representación comprimida:", compressed_ids[0])

# Visualizar distribución de compresión
plt.hist(compressed_ids, bins=len(set(compressed_ids)), alpha=0.7)
plt.title("Distribución de datos comprimidos por el SOM")
plt.xlabel("ID de neurona ganadora (cluster)")
plt.ylabel("Número de muestras")
plt.show()
```

```text
Vector original (13 dimensiones): [0.84210526 0.1916996  0.57219251 0.25773196 0.61956522 0.62758621
 0.57383966 0.28301887 0.59305994 0.37201365 0.45528455 0.97069597
 0.56134094]
Representación comprimida: 2
```

![Salida de la celda 45](entradas/rna-no-supervisadas/notebook/celda45-1.png)

#### Preprocesamiento de otros modelos.

Al igual que otras técnicas de clústering, este modelo nos sirve para etiquetar datos y estas etiquetas pueden ser utilizadas por otros modelos.

**Ejercicio**: Terminar el análisis implementando el modelo k-nn de clasificación con el preprocesamiento ofrecido por el SOM.

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

# Representar cada muestra por su neurona ganadora (x, y)
X_som = np.array([som.winner(x) for x in X_scaled])
X_som_flat = np.array([x * 10 + y for x, y in X_som]).reshape(-1, 1)  # codificación 1D

# Separar datos
X_train, X_test, y_train, y_test = train_test_split(X_som_flat, y, test_size=0.2, random_state=42)

# Clasificador kNN
clf = KNeighborsClassifier(n_neighbors=3)
clf.fit(X_train, y_train)

# Evaluación
y_pred = clf.predict(X_test)
print("Accuracy:", accuracy_score(y_test, y_pred))
print(classification_report(y_test, y_pred))
```

```text
Accuracy: 0.9444444444444444
              precision    recall  f1-score   support

           0       0.93      1.00      0.97        14
           1       1.00      0.86      0.92        14
           2       0.89      1.00      0.94         8

    accuracy                           0.94        36
   macro avg       0.94      0.95      0.94        36
weighted avg       0.95      0.94      0.94        36
```

Los resultados son impresionantes.

## Ahora te toca a ti

Los SOM son una herramienta poderosísima en Data-Science, pero poco conocida por lo que puede ser especialmente llamativa. Mi idea es que crees un análisis siguiendo la estructura de trabajo de CRISP-DM o KDD.

Para este trabajo no quiero que os comais la cabeza con el python, quiero que busquéis algún sector al que os queráis dedicar, busquéis un conjunto de datos e implementéis este análisis, quiero mucho texto explicando los datos y las gráficas y poco python. Os dejo un ejemplo que me ha hecho ChatGPT

### Actividad propuesta: Análisis de segmentación de clientes con SOM en el sector bancario
Contexto profesional:

Como data scientist en una entidad financiera, necesitas entender los perfiles de los clientes para personalizar productos y campañas de marketing. Para ello, aplicarás SOM para segmentar y analizar el comportamiento de los clientes de forma no supervisada.

### Objetivo de la actividad:
* Utilizar Mapas Autoorganizados para:

* Detectar grupos de clientes similares (clustering)

* Explorar variables clave como ingresos, edad, historial crediticio, etc.

* Identificar anomalías (clientes con comportamiento fuera de lo normal)

* Comprimir perfiles para visualización o usar los clusters en modelos de predicción (churn, impagos...)

### Dataset sugerido:
* Customer Personality Analysis Dataset
* Fuente: [Kaggle](https://www.kaggle.com/datasets/imakash3011/customer-personality-analysis)
* Contiene información de marketing directo de una compañía de retail (que puede ser tratada como banco minorista): edad, ingresos, gasto en distintos productos, estado civil, educación, etc.

### Actividades paso a paso:
#### Preprocesamiento de datos:

* Limpiar datos faltantes

* Normalizar variables numéricas

* Codificar categóricas si es necesario

#### Aplicar SOM:

* Clustering de clientes

* Mapas de componentes para explorar variables clave

* Detección de anomalías (clientes fuera de perfil)

* Comprimir clientes en coordenadas (para visualización o machine learning)

#### Conclusión:

* ¿Qué segmentos de clientes puedes identificar?

* ¿Qué patrones o insights obtuviste?

* ¿Cómo podrías usar esta segmentación en campañas de marketing personalizadas o para prevenir la fuga de clientes?
