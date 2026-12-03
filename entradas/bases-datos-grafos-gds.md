<!-- notebook -->
# Notebook: Soluciones_parte_1.ipynb

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1om-i0MzTTHEfOq_o2vdxyv9FnyuihMUC)*

## Soluciones de la primera parte

Estudiamos Karate Club con tres preguntas: **¿quién tiene más contactos?** (grado), **¿quién recibe más importancia de sus vecinos?** (PageRank) y **¿qué grupos aparecen?** (Louvain). Primero comprobamos los datos y después interpretamos tablas y gráficos.

### Carga de datos

```python
!pip install graphdatascience
```

```python
from graphdatascience import GraphDataScience
# En la propia bbdd hemos metido el plugin que contiene los datasets de la práctica
gds = GraphDataScience("bolt://localhost:7687", auth=("neo4j", "contraseña"))
print(gds.server_version(), gds.version())
```

```text
2026.8.1 2026.8.1
```

### Carga del dataset de Karate

Cada **nodo** es una persona y cada **arista** una relación entre dos personas. El grafo es **no dirigido**: si A está conectado con B, B también está conectado con A. Todas las relaciones tienen el mismo peso.

```python
  if gds.graph.exists("karate_club")["exists"]:
      gds.graph.drop(gds.graph.get("karate_club"))

  G_karate = gds.graph.load_karate_club(graph_name="karate_club", undirected=True)
```

### Exploración del grafo

Tenemos **34 personas y 78 aristas únicas**. Llamamos $n$ al número de nodos y $m$ al número de aristas:

$$n=34, \qquad m=78$$

GDS representa cada arista no dirigida en ambos sentidos. Por eso exporta $2m=156$ relaciones: no son 156 amistades distintas.

El **grado medio** indica cuántos contactos tiene una persona, de media:

$$\bar{k}=\frac{2m}{n}=\frac{156}{34}\approx 4{,}59$$

La **densidad** indica qué proporción de las conexiones posibles existe:

$$D=\frac{m}{n(n-1)/2}=\frac{78}{561}\approx 0{,}139$$

Es decir, existe aproximadamente el **13,9 %** de las conexiones posibles. Estas fórmulas son para un grafo simple no dirigido, sin aristas repetidas ni conexiones de un nodo consigo mismo.

```python
  # Resumen del objeto Graph
  print(G_karate.name(), "|", G_karate.node_count(), "nodos |", G_karate.relationship_count(), "relaciones")
  print("Etiquetas:", G_karate.node_labels())
  print("Tipos de relación:", G_karate.relationship_types())
  print("Propiedades de nodo:", G_karate.node_properties())
  print("Propiedades de relación:", G_karate.relationship_properties())
  print("Memoria:", G_karate.memory_usage())

  # Distribución de grados (sin ejecutar ningún algoritmo, GDS la calcula al proyectar)
  G_karate.degree_distribution()

  # Volcar las relaciones a pandas para inspeccionarlas
  edges = gds.graph.relationships.stream(G_karate)
  print(edges.shape)   # esperamos (156, 3): cada arista en los dos sentidos
  edges.head(10)

  # Comprobar que efectivamente hay 78 aristas únicas
  import pandas as pd
  und = pd.DataFrame({
      "a": edges[["sourceNodeId", "targetNodeId"]].min(axis=1),
      "b": edges[["sourceNodeId", "targetNodeId"]].max(axis=1),
  }).drop_duplicates()
  print(len(und), "aristas únicas")

  # Estado general del catálogo
  und = pd.DataFrame({
      "a": edges[["sourceNodeId", "targetNodeId"]].min(axis=1),
      "b": edges[["sourceNodeId", "targetNodeId"]].max(axis=1),
  }).drop_duplicates()
  print(len(und), "aristas únicas")
```

```text
karate_club | 34 nodos | 156 relaciones
Etiquetas: ['Person']
Tipos de relación: ['KNOWS']
Propiedades de nodo: Person    []
dtype: object
Propiedades de relación: KNOWS    []
dtype: object
Memoria: 13116 Bytes
(156, 3)
78 aristas únicas
78 aristas únicas
```

### Visualización del grafo

GDS calcula los resultados. **NetworkX y matplotlib** nos permiten dibujarlos.

Los números identifican personas y las líneas indican relaciones. En esta primera figura todos los nodos tienen el mismo tamaño.

Las posiciones las calcula un algoritmo de dibujo (*layout*): no son ubicaciones reales y la distancia no mide exactamente la amistad. Guardamos las posiciones con `seed=42` y las reutilizamos para reconocer a cada persona en las siguientes figuras.

```python
!pip install networkx matplotlib
```

```python
import networkx as nx
import matplotlib.pyplot as plt
import pandas as pd

edges = gds.graph.relationships.stream(G_karate)

G_nx = nx.Graph()
G_nx.add_edges_from(zip(edges["sourceNodeId"], edges["targetNodeId"]))
print(G_nx.number_of_nodes(), "nodos,", G_nx.number_of_edges(), "aristas")   # 34, 78

pos = nx.spring_layout(G_nx, seed=42)   # layout fijo para todas las figuras

plt.figure(figsize=(9, 7))
nx.draw_networkx(G_nx, pos, node_color="lightsteelblue", edge_color="gray", node_size=500, font_size=9)
plt.title("Zachary's Karate Club")
plt.axis("off")
plt.show()
```

```text
34 nodos, 78 aristas
```

![Salida de la celda 11](entradas/bases-datos-grafos/gds/celda11-1.png)

### Degree Centrality: ¿quién tiene más contactos?

El **grado** es el número de vecinos de un nodo. Si una persona conoce a 6 personas, su grado es 6:

$$k_i=|N(i)|$$

$N(i)$ es el conjunto de vecinos de la persona $i$. Aquí GDS devuelve ese recuento en `score`, sin normalizar.

También podemos expresar el grado como proporción de las otras $n-1$ personas:

$$C_D(i)=\frac{k_i}{n-1}$$

El nodo **34** tiene 17 contactos de los 33 posibles:

$$C_D(34)=\frac{17}{33}\approx 0{,}515$$

**Comprobación práctica:** cada arista suma un contacto a cada extremo, así que:

$$\sum_i k_i=2m=156$$

Usamos `stream` para recibir una tabla con `nodeId` y `score`, y comprobamos los grados con NetworkX. Este dataset está en el catálogo de GDS en memoria; no lo hemos cargado como nodos persistentes de Neo4j.

```python
degree = gds.degree.stream(G_karate)
degree = degree.sort_values("score", ascending=False).reset_index(drop=True)
print(degree.head(10))
print("Suma de grados:", degree["score"].sum())   # 156 = 2 * 78

# Comprobación contra networkx: deben coincidir nodo a nodo
deg_nx = pd.Series(dict(G_nx.degree()), name="degree_nx")
check = degree.set_index("nodeId").join(deg_nx)
print("¿Coincide con networkx?", (check["score"] == check["degree_nx"]).all())
```

```text
   nodeId  score
0      34   17.0
1       1   16.0
2      33   12.0
3       3   10.0
4       2    9.0
5       4    6.0
6      32    6.0
7      24    5.0
8       9    5.0
9      14    5.0
Suma de grados: 156.0
¿Coincide con networkx? True
```

**Cómo leer el gráfico:** un círculo más grande significa más contactos. Lo que hacemos proporcional al grado es el **área**, no el diámetro:

$$A_i=60\,k_i$$

Los nodos **34 y 1** destacan porque tienen **17 y 16 contactos**, respectivamente. Un nodo de grado 8 ocupa el doble de área que uno de grado 4.

El grado cuenta contactos directos; no basta por sí solo para saber quién conecta grupos separados.

```python
deg = degree.set_index("nodeId")["score"]

plt.figure(figsize=(9, 7))
nx.draw_networkx(G_nx, pos, node_size=[deg[n] * 60 for n in G_nx.nodes()],
                 node_color="lightsteelblue", edge_color="gray", font_size=9)
plt.title("Degree Centrality (tamaño ∝ grado)")
plt.axis("off")
plt.show()
```

![Salida de la celda 15](entradas/bases-datos-grafos/gds/celda15-1.png)

### PageRank: ¿quién recibe más importancia de sus contactos?

Imagina que recorres la red: con probabilidad **0,85** sigues una conexión elegida al azar y con probabilidad **0,15** saltas a cualquier persona. PageRank mide dónde pasarías más tiempo tras muchos pasos.

Cada persona reparte su importancia entre sus vecinos. Si tiene puntuación 2 y cuatro vecinos, aporta $2/4=0{,}5$ a cada uno, antes de aplicar el factor 0,85.

Para este grafo no dirigido, sin pesos ni nodos aislados, la fórmula en escala de probabilidad es:

$$p_i^{(t+1)}=\frac{1-d}{n}+d\sum_{j\in N(i)}\frac{p_j^{(t)}}{k_j}, \qquad d=0{,}85$$

$p_i^{(t)}$ es la puntuación de la persona $i$ en el paso $t$ y $k_j$ es el número de vecinos de quien aporta importancia. **Un vecino importante reparte su aportación entre todos sus contactos.**

GDS devuelve aquí scores sin normalizar: `3.288` no es una probabilidad. Podemos convertir los resultados en proporciones:

$$\widehat{p}_i=\frac{\mathrm{score}_i}{\sum_j\mathrm{score}_j}$$

- `dampingFactor=0.85` controla la probabilidad de seguir conexiones.
- `maxIterations=20` limita los pasos; **no garantiza la convergencia**. Para comprobarla, se pueden consultar `didConverge` y `ranIterations` con `gds.pageRank.stats`, usando los mismos parámetros.

**Ejemplo de la tabla guardada:** los nodos **32 y 4** tienen grado 6, pero PageRank les asigna aproximadamente **1,213 y 1,169**. Tener el mismo número de contactos no implica recibir la misma importancia.

La **correlación de Spearman** compara el orden de las dos medidas:

$$\rho_S=\operatorname{corr}\bigl(\operatorname{rango}(k),\operatorname{rango}(\mathrm{score})\bigr)$$

Un valor próximo a 1 indica órdenes muy parecidos; próximo a −1, órdenes opuestos. El **0,979** guardado muestra que ambos rankings se parecen mucho. Spearman usa rangos medios en los empates; las columnas de ranking de esta tabla muestran la mejor posición del empate.

[Referencia: PageRank en Neo4j GDS](https://neo4j.com/docs/graph-data-science/current/algorithms/page-rank/)

```python
pagerank = gds.pageRank.stream(G_karate, maxIterations=20, dampingFactor=0.85)
pagerank = pagerank.sort_values("score", ascending=False).reset_index(drop=True)
print(pagerank.head(10))

# Comparación de rankings: grado vs PageRank
comp = (degree.rename(columns={"score": "degree"})
        .merge(pagerank.rename(columns={"score": "pagerank"}), on="nodeId"))
comp["rank_degree"] = comp["degree"].rank(ascending=False, method="min").astype(int)
comp["rank_pagerank"] = comp["pagerank"].rank(ascending=False, method="min").astype(int)
print(comp.sort_values("rank_pagerank").head(10))
print("Correlación Spearman:", comp["degree"].corr(comp["pagerank"], method="spearman").round(3))
```

```text
   nodeId     score
0      34  3.287865
1       1  3.162529
2      33  2.336371
3       3  1.856204
4       2  1.721732
5      32  1.212745
6       4  1.168501
7      24  1.029607
8       9  0.969829
9      14  0.961982
   nodeId  degree  pagerank  rank_degree  rank_pagerank
0      34    17.0  3.287865            1              1
1       1    16.0  3.162529            2              2
2      33    12.0  2.336371            3              3
3       3    10.0  1.856204            4              4
4       2     9.0  1.721732            5              5
6      32     6.0  1.212745            6              6
5       4     6.0  1.168501            6              7
7      24     5.0  1.029607            8              8
8       9     5.0  0.969829            8              9
9      14     5.0  0.961982            8             10
Correlación Spearman: 0.979
```

**Cómo leer el gráfico:** un círculo mayor indica mayor PageRank. Los nodos **34 y 1** vuelven a destacar.

$$A_i^{PR}=\frac{\mathrm{score}_i}{\sum_j\mathrm{score}_j}\left(60\sum_j k_j\right)$$

Así compararíamos la importancia relativa de cada persona. Para diferencias pequeñas, como la de **32 y 4**, es más útil consultar la tabla.

```python
  pr = pagerank.set_index("nodeId")["score"]
  deg = degree.set_index("nodeId")["score"]

  # Igualar el área total a la figura de grado.
  sizes = pr / pr.sum() * (deg.sum() * 60)

  plt.figure(figsize=(9, 7))
  nx.draw_networkx(
      G_nx, pos,
      node_size=[sizes[n] for n in G_nx.nodes()],
      node_color="lightsteelblue",
      edge_color="gray",
      linewidths=0.8,
      edgecolors="white",
      font_size=9,
  )
  plt.title("PageRank (área proporcional al score)")
  plt.axis("off")
  plt.show()
```

![Salida de la celda 19](entradas/bases-datos-grafos/gds/celda19-1.png)

### Louvain: ¿qué grupos aparecen en la red?

Louvain busca **comunidades**: grupos con más conexiones internas de las esperadas por azar. No tenemos que indicarle cuántos grupos queremos.

La **modularidad**, $Q$, evalúa esa separación. Para este grafo no dirigido y sin pesos:

$$Q=\sum_C\left[\frac{l_C}{m}-\left(\frac{d_C}{2m}\right)^2\right]$$

- $l_C$: número de aristas dentro de la comunidad $C$, contadas una sola vez.
- $d_C$: suma de los grados de sus nodos, incluyendo conexiones hacia fuera.
- $m=78$: número total de aristas.

La idea es **conexiones internas observadas menos conexiones internas esperadas** en una red aleatoria que conserva los grados. Louvain busca aumentar esa diferencia.

El resultado guardado muestra **4 comunidades** y $Q\approx 0{,}419$. No significa un 41,9 % de acierto y no existe un umbral universal de modularidad que garantice comunidades buenas.

`stream` devuelve la comunidad de cada nodo y `stats` resume una ejecución. Las dos llamadas siguientes son **ejecuciones independientes**: si obtienen particiones distintas, las estadísticas no describirán necesariamente la tabla anterior.

```python
louvain = gds.louvain.stream(G_karate)
print(louvain["communityId"].value_counts())

stats = gds.louvain.stats(G_karate)
print("Comunidades:", stats["communityCount"], "| Modularidad:", round(stats["modularity"], 4))
```

```text
communityId
3     12
32    11
25     6
5      5
Name: count, dtype: int64
Comunidades: 4 | Modularidad: 0.4188
```

**Cómo leer el gráfico:** el color indica la comunidad y el tamaño es igual para todos los nodos.

Los números de comunidad son identificadores, no puntuaciones: la comunidad 32 no es mejor que la 3 por su número.

Busca conexiones entre personas del mismo color y después las líneas que unen colores diferentes. La posición ayuda a explorar el dibujo, pero Louvain decide los grupos a partir de las conexiones.

```python
comm = louvain.set_index("nodeId")["communityId"]

plt.figure(figsize=(9, 7))
nx.draw_networkx(G_nx, pos, node_color=[comm[n] for n in G_nx.nodes()], cmap="tab10",
                 edge_color="gray", node_size=500, font_size=9)
plt.title(f"Louvain — {stats['communityCount']} comunidades")
plt.axis("off")
plt.show()
```

![Salida de la celda 23](entradas/bases-datos-grafos/gds/celda23-1.png)

#### Comparación con las facciones reales

El club acabó dividido en dos facciones: **Mr. Hi** y **Officer**. NetworkX incluye esa información y la usamos como referencia.

En estos datos, GDS numera del 1 al 34 y NetworkX del 0 al 33. Sumamos 1 para comparar a las mismas personas.

**Cómo leer la tabla:** cada fila es una comunidad de Louvain y cada columna una facción real. Una fila con 11 y 1 significa que 11 personas pertenecen a una facción y una a la otra.

La **pureza** resume cuántas personas pertenecen a la facción mayoritaria de su comunidad:

$$P=\frac{\sum_C\max(n_{C,\mathrm{Hi}},n_{C,\mathrm{Officer}})}{n}$$

$n_{C,F}$ cuenta las personas de la comunidad $C$ que pertenecen a la facción $F$. En la tabla guardada:

$$P=\frac{11+5+6+10}{34}=\frac{32}{34}\approx 94{,}1\%$$

Hay **dos personas** cuya facción no coincide con la mayoritaria de su comunidad. La coincidencia es alta, pero la pureza puede aumentar simplemente dividiendo en muchos grupos pequeños.

Louvain busca modularidad, no reconstruir exactamente la división histórica: encontrar cuatro comunidades en lugar de dos facciones no implica un error.

```python
K_nx = nx.karate_club_graph()
faction = pd.Series({n + 1: d["club"] for n, d in K_nx.nodes(data=True)}, name="faction")

val = louvain.set_index("nodeId").join(faction)
tabla = pd.crosstab(val["communityId"], val["faction"])
print(tabla)
```

```text
faction      Mr. Hi  Officer
communityId                 
3                11        1
5                 5        0
25                0        6
32                1       10
```

**Cómo leer esta última figura:**

- **Color:** comunidad de Louvain.
- **Círculo:** facción Mr. Hi.
- **Cuadrado:** facción Officer.

Un color con casi todos círculos o casi todos cuadrados indica una comunidad que coincide bastante con una facción. Si aparecen ambas formas, hay mezcla.

Busca las dos personas que no coinciden con la facción mayoritaria de su comunidad en el resultado guardado. Son casos interesantes para interpretar: comunidad estructural y facción histórica no son exactamente lo mismo.

```python
plt.figure(figsize=(9, 7))
for shape, name in [("o", "Mr. Hi"), ("s", "Officer")]:
    nodes = [n for n in G_nx.nodes() if faction[n] == name]
    nx.draw_networkx_nodes(G_nx, pos, nodelist=nodes, node_shape=shape,
                           node_color=[comm[n] for n in nodes], cmap="tab10",
                           vmin=comm.min(), vmax=comm.max(), node_size=500, label=name)
nx.draw_networkx_edges(G_nx, pos, edge_color="gray")
nx.draw_networkx_labels(G_nx, pos, font_size=9)
plt.legend(title="Facción real (forma)")
plt.title("Color = comunidad Louvain · Forma = facción real")
plt.axis("off")
plt.show()
```

![Salida de la celda 27](entradas/bases-datos-grafos/gds/celda27-1.png)

## Cora: una red de publicaciones

Pasamos de personas a **artículos científicos**. Cada nodo es una publicación y las relaciones `CITES` conectan publicaciones mediante citas. Conservamos la dirección que trae el dataset: invertir las flechas cambiaría el significado de PageRank.

**Atención al sentido:** el formato original de Cora coloca primero el artículo citado y después el que cita. El cargador instalado conserva el orden de esas columnas como origen y destino. Por tanto, interpretamos aquí PageRank sobre esa orientación, **del citado hacia el que lo cita**; no lo presentamos como un ranking de artículos más citados. [Formato de Cora](https://github.com/tkipf/pygcn/blob/master/data/cora/README).

| Pregunta | Algoritmo | Qué vamos a mirar |
|---|---|---|
| ¿Qué nodos reciben más importancia siguiendo las flechas? | PageRank | Ranking y entorno de un nodo destacado |
| ¿Qué conjuntos están conectados si ignoramos las flechas? | WCC | Número de componentes y sus tamaños |
| ¿Entre qué nodos se puede ir y volver siguiendo las flechas? | SCC | Componentes con varios nodos y ciclos |

Mantenemos el formato de Karate: **explicación, fórmula, cálculo, comprobación y gráfico**. Una componente es un conjunto conectado; no es necesariamente una comunidad temática.

### Carga del dataset de Cora

Cargamos Cora como **dirigido** (`undirected=False`). Si lo convirtiéramos en no dirigido, perderíamos la diferencia que queremos estudiar entre WCC y SCC.

La versión incluida en el cliente contiene **2.708 nodos** y **5.429 relaciones**. `subject` representa una categoría temática y `features` describe características del artículo; estos tres algoritmos usan las conexiones, no esas propiedades.

Reutilizamos la conexión `gds` definida al principio del notebook. Usamos nombres terminados en `_cora` para conservar los resultados de Karate.

```python
import networkx as nx
import matplotlib.pyplot as plt
import pandas as pd
from IPython.display import display

if gds.graph.exists("cora_practica")["exists"]:
    gds.graph.drop(gds.graph.get("cora_practica"))
G_cora = gds.graph.load_cora(graph_name="cora_practica", undirected=False)
print(G_cora.name(), "|", G_cora.node_count(), "nodos |",
      G_cora.relationship_count(), "relaciones")
print("Etiquetas:", G_cora.node_labels())
print("Tipos:", G_cora.relationship_types())
print("Propiedades:", G_cora.node_properties())
```

```text
cora_practica | 2708 nodos | 5429 relaciones
Etiquetas: ['Paper']
Tipos: ['CITES']
Propiedades: Paper    [features, subject]
dtype: object
```

### Exploración del grafo

En un grafo dirigido distinguimos **grado de entrada** ($k_i^{in}$: flechas que llegan) y **grado de salida** ($k_i^{out}$: flechas que salen).

$$\sum_i k_i^{in}=\sum_i k_i^{out}=m$$

Cada relación tiene un origen y un destino. Por eso el grado medio de entrada y el de salida son ambos $m/n$, aproximadamente **2,00** aquí.

Construimos un `DiGraph` y añadimos todos los nodos, incluidos los que pudieran estar aislados. Comprobamos que NetworkX conserva el número de relaciones: si hubiera duplicados dirigidos, un grafo simple los agruparía.

```python
edges_cora = gds.graph.relationships.stream(G_cora)
subjects_cora = gds.graph.nodeProperty.stream(G_cora, "subject")
G_cora_nx = nx.DiGraph()
G_cora_nx.add_nodes_from(subjects_cora["nodeId"])
G_cora_nx.add_edges_from(zip(edges_cora["sourceNodeId"], edges_cora["targetNodeId"]))
n_cora, m_cora = G_cora_nx.number_of_nodes(), G_cora_nx.number_of_edges()
assert n_cora == G_cora.node_count() == 2708
assert m_cora == G_cora.relationship_count() == 5429
assert sum(dict(G_cora_nx.in_degree()).values()) == m_cora
assert sum(dict(G_cora_nx.out_degree()).values()) == m_cora
degrees_cora = pd.DataFrame({
    "entrada": dict(G_cora_nx.in_degree()),
    "salida": dict(G_cora_nx.out_degree()),
}).rename_axis("nodeId")
print(f"Grado medio de entrada y salida: {m_cora/n_cora:.3f}")
print("Nodos sin salidas:", int((degrees_cora["salida"] == 0).sum()))
print("Nodos aislados:", nx.number_of_isolates(G_cora_nx))
display(degrees_cora.describe().round(2))
display(edges_cora.head())
```

```text
Grado medio de entrada y salida: 2.005
Nodos sin salidas: 1143
Nodos aislados: 0
       entrada   salida
count  2708.00  2708.00
mean      2.00     2.00
std       1.48     5.22
min       0.00     0.00
25%       1.00     0.00
50%       2.00     1.00
75%       3.00     2.00
max       5.00   166.00
   sourceNodeId  targetNodeId relationshipType
0         31336         31349            CITES
1         31336        686532            CITES
2         31336       1129442            CITES
3         13195       1107312            CITES
4         13195       1120731            CITES
```

### Visualización: una vista manejable

Con miles de nodos, una figura con todos los números sería difícil de leer. Para las vistas con flechas elegimos **hasta 20 nodos** alrededor del nodo con más entradas, recorriendo vecinos sin distinguir el sentido solo para seleccionar la vista.

El dibujo conserva las flechas originales. **Los algoritmos se calculan sobre todo Cora**, no sobre este recorte. Guardamos las posiciones para comparar esta figura con PageRank. Las conexiones hacia nodos fuera de la vista no aparecen.

```python
center_cora = int(degrees_cora["entrada"].idxmax())
nodes_view_cora = [center_cora]
for _, target in nx.bfs_edges(G_cora_nx.to_undirected(), center_cora, sort_neighbors=sorted):
    nodes_view_cora.append(target)
    if len(nodes_view_cora) == 20:
        break
view_cora = G_cora_nx.subgraph(nodes_view_cora).copy()
pos_cora = nx.kamada_kawai_layout(view_cora.to_undirected())
plt.figure(figsize=(11, 8))
nx.draw_networkx(view_cora, pos_cora, node_color="lightsteelblue",
                 node_size=450, font_size=7, edge_color="gray",
                 arrows=True, arrowsize=12, connectionstyle="arc3,rad=0.06")
plt.title(f"Cora: vista de {len(view_cora)} nodos alrededor de {center_cora}")
plt.axis("off")
plt.show()
```

![Salida de la celda 34](entradas/bases-datos-grafos/gds/celda34-1.png)

### PageRank: importancia siguiendo las flechas

Una flecha $j\to i$ permite que $j$ aporte importancia a $i$. Esa aportación se reparte entre las salidas de $j$:

$$s_i^{(t+1)}=(1-d)+d\sum_{j\to i}\frac{s_j^{(t)}}{k_j^{out}},\qquad d=0{,}85$$

Esta es la actualización de scores sin normalizar usada aquí por GDS. Los nodos sin salidas reciben puntuación, pero no tienen enlaces por los que repartirla. No asumimos que los scores sumen 1 ni que coincidan directamente con implementaciones que redistribuyen esa masa.

**Ejemplo:** un nodo con score 2 y cuatro salidas aporta $0{,}85\times 2/4=0{,}425$ a cada destino. Tener muchas entradas ayuda, pero importa también quién las origina y entre cuántas salidas reparte su score.

Permitimos hasta 200 iteraciones y comprobamos la convergencia. Comparamos el ranking con las entradas; no interpretamos automáticamente un identificador como el título de un artículo.

```python
config_pr_cora = dict(maxIterations=200, dampingFactor=0.85, tolerance=1e-8)
stats_pr_cora = gds.pageRank.stats(G_cora, **config_pr_cora)
print("¿Converge?", stats_pr_cora["didConverge"],
      "| Iteraciones:", stats_pr_cora["ranIterations"])
assert stats_pr_cora["didConverge"], "Revisar convergencia antes de interpretar el ranking."
pagerank_cora = gds.pageRank.stream(G_cora, **config_pr_cora)
pagerank_cora = pagerank_cora.sort_values(["score", "nodeId"], ascending=[False, True])
pr_cora = pagerank_cora.set_index("nodeId")["score"]
comparison_cora = degrees_cora.join(pr_cora.rename("pagerank"))
comparison_cora["rank_entrada"] = comparison_cora["entrada"].rank(ascending=False, method="min").astype(int)
comparison_cora["rank_pagerank"] = comparison_cora["pagerank"].rank(ascending=False, method="min").astype(int)
assert pr_cora.index.is_unique and len(pr_cora) == n_cora
assert comparison_cora["pagerank"].notna().all() and (pr_cora > 0).all()
display(comparison_cora.sort_values("pagerank", ascending=False).head(10))
print("Spearman (entradas vs PageRank):",
      round(comparison_cora["entrada"].corr(comparison_cora["pagerank"], method="spearman"), 3))
```

```text
¿Converge? True | Iteraciones: 112
        entrada  salida  pagerank  rank_entrada  rank_pagerank
nodeId                                                        
683355        5       1  3.728816             1              1
683404        4       1  3.581740           181              2
39210         4       2  2.728168           181              3
578347        5       1  2.690299             1              4
578309        5       1  2.587618             1              5
32698         4       1  2.553357           181              6
289085        4       1  2.522832           181              7
689152        3       1  2.504189           493              8
9513          5       1  2.436012             1              9
95719         2       1  2.324750           957             10
Spearman (entradas vs PageRank): 0.757
```

**Cómo leer las figuras:** las barras muestran los diez scores mayores de todo Cora. En la vista local reutilizamos las posiciones anteriores y hacemos el área proporcional al PageRank, con un máximo de 1.400 puntos cuadrados para controlar los solapamientos:

$$A_i=1400\,\frac{s_i}{\max_{j\in V_{vista}}s_j}$$

El nodo más importante de todo el dataset podría no aparecer en esta vista. Compara los puestos de entrada y PageRank de la tabla: ¿hay un nodo que mejora su posición sin ser el que más entradas tiene?

```python
top_pr_cora = pagerank_cora.head(10).sort_values("score")
fig, axes = plt.subplots(1, 2, figsize=(16, 7))
axes[0].barh(top_pr_cora["nodeId"].astype(str), top_pr_cora["score"], color="steelblue")
axes[0].set(xlabel="PageRank (score GDS)", ylabel="nodeId", title="Cora: top 10 global")
max_view_pr_cora = pr_cora.loc[list(view_cora)].max()
nx.draw_networkx(view_cora, pos_cora, ax=axes[1],
                 node_size=[1400 * pr_cora[n] / max_view_pr_cora for n in view_cora],
                 node_color="lightsteelblue", edge_color="gray", font_size=7,
                 arrows=True, arrowsize=12, connectionstyle="arc3,rad=0.06")
axes[1].set_title("Misma vista: área proporcional a PageRank")
axes[1].axis("off")
plt.tight_layout()
plt.show()
```

![Salida de la celda 38](entradas/bases-datos-grafos/gds/celda38-1.png)

### WCC: conexiones sin tener en cuenta las flechas

Dos nodos pertenecen a la misma **componente débilmente conectada** si existe un camino entre ellos al ignorar el sentido de las relaciones.

$$u\sim_{WCC}v\iff \text{existe un camino entre }u\text{ y }v\text{ ignorando las flechas}$$

Por ejemplo, $A\to B\leftarrow C$ forma **una WCC**: podemos unir los tres nodos al ignorar las flechas. No existe ninguna relación entre WCC distintas.

Medimos cuántas componentes hay y qué proporción de publicaciones reúne la mayor:

$$f_{max}=\frac{\max_C |C|}{n}$$

Un valor alto indica que gran parte de la red está conectada de alguna manera, pero no garantiza que podamos recorrerla siguiendo las flechas.

```python
wcc_cora = gds.wcc.stream(G_cora)
sizes_wcc_cora = wcc_cora.groupby("componentId").size().sort_values(ascending=False)
partition_wcc_cora = {frozenset(group["nodeId"]) for _, group in wcc_cora.groupby("componentId")}
assert partition_wcc_cora == {frozenset(c) for c in nx.weakly_connected_components(G_cora_nx)}
assert sizes_wcc_cora.sum() == n_cora
print("WCC:", len(sizes_wcc_cora))
print("Nodos en la mayor:", sizes_wcc_cora.iloc[0])
print(f"Proporción en la mayor: {sizes_wcc_cora.iloc[0]/n_cora:.1%}")
print("Coincide con NetworkX: True")
display(sizes_wcc_cora.head(10).rename("nodos").to_frame())
```

```text
WCC: 78
Nodos en la mayor: 2485
Proporción en la mayor: 91.8%
Coincide con NetworkX: True
             nodos
componentId       
0             2485
86              26
1108             9
1955             8
364              6
61               5
282              5
1759             5
272              4
1915             4
```

**Cómo leer el gráfico de WCC:** cada barra representa una de las diez componentes mayores. Su altura cuenta publicaciones; el identificador de componente no es una puntuación.

La segunda figura cuenta cuántas componentes tienen cada tamaño. Usamos escala logarítmica y lo indicamos en los ejes para que se distingan tanto grupos pequeños como grandes. No estamos pintando comunidades temáticas.

```python
fig, axes = plt.subplots(1, 2, figsize=(13, 5))
sizes_wcc_cora.head(10).rename_axis("componentId").plot.bar(ax=axes[0], color="lightsteelblue")
axes[0].set(title="WCC: las diez mayores", ylabel="Número de nodos")
frequency_wcc_cora = sizes_wcc_cora.value_counts().sort_index()
axes[1].scatter(frequency_wcc_cora.index, frequency_wcc_cora.values, color="steelblue")
axes[1].set(xscale="log", yscale="log", xlabel="Tamaño de componente (log)",
            ylabel="Número de componentes (log)", title="WCC: distribución de tamaños")
plt.tight_layout()
plt.show()
```

![Salida de la celda 42](entradas/bases-datos-grafos/gds/celda42-1.png)

### SCC: poder ir y volver siguiendo las flechas

Una **componente fuertemente conectada** permite ir de cualquier nodo a cualquier otro y regresar, respetando la dirección:

$$u\sim_{SCC}v\iff (u\leadsto v)\land(v\leadsto u)$$

En $A\to B\leftarrow C$ hay **tres SCC**, de un nodo cada una. En $A\to B\to C\to A$ hay **una SCC** de tres nodos: el ciclo permite ir y volver.

Toda SCC queda dentro de una WCC. Por eso:

$$\#SCC\geq\#WCC$$

Una SCC de un solo nodo no implica que ese nodo esté aislado: puede tener muchas conexiones sin un camino de vuelta. Una SCC con varios nodos evidencia ciclos en las direcciones almacenadas; no debemos asumir que esta versión de una red de citas sea acíclica.

```python
scc_cora = gds.scc.stream(G_cora)
sizes_scc_cora = scc_cora.groupby("componentId").size().sort_values(ascending=False)
partition_scc_cora = {frozenset(group["nodeId"]) for _, group in scc_cora.groupby("componentId")}
assert partition_scc_cora == {frozenset(c) for c in nx.strongly_connected_components(G_cora_nx)}
components_cora = wcc_cora.rename(columns={"componentId": "wcc"}).merge(
    scc_cora.rename(columns={"componentId": "scc"}), on="nodeId", validate="one_to_one")
assert len(components_cora) == n_cora
assert components_cora.groupby("scc")["wcc"].nunique().eq(1).all()
assert sizes_scc_cora.sum() == n_cora and len(sizes_scc_cora) >= len(sizes_wcc_cora)
print("SCC:", len(sizes_scc_cora))
print("SCC de un nodo:", int((sizes_scc_cora == 1).sum()))
print("SCC con varios nodos:", int((sizes_scc_cora > 1).sum()))
print("Nodos en la mayor SCC:", sizes_scc_cora.iloc[0])
print("Coincide con NetworkX y cada SCC está dentro de una WCC: True")
display(sizes_scc_cora.head(10).rename("nodos").to_frame())
```

```text
SCC: 2526
SCC de un nodo: 2404
SCC con varios nodos: 122
Nodos en la mayor SCC: 13
Coincide con NetworkX y cada SCC está dentro de una WCC: True
             nodos
componentId       
2409            13
591              7
41               6
129              5
416              5
204              5
1775             5
1121             4
1080             4
84               4
```

**Cómo leer la comparación:** la primera figura muestra el tamaño de las diez SCC mayores. La segunda reutiliza la vista local y colorea por SCC, con todos los nodos del mismo tamaño.

Los colores son categorías, no intensidades de importancia. Las SCC se han calculado en el grafo completo: el camino que une dos nodos del mismo color puede pasar por publicaciones que no se muestran. La tabla final permite comparar WCC y SCC sin depender de los colores del dibujo.

```python
scc_ids_cora = scc_cora.set_index("nodeId")["componentId"]
visible_scc_cora = sorted(set(scc_ids_cora.loc[list(view_cora)]))
color_scc_cora = {cid: i for i, cid in enumerate(visible_scc_cora)}
fig, axes = plt.subplots(1, 2, figsize=(16, 7))
sizes_scc_cora.head(10).plot.bar(ax=axes[0], color="lightsteelblue")
axes[0].set(title="SCC: las diez mayores", xlabel="componentId", ylabel="Número de nodos")
nx.draw_networkx(view_cora, pos_cora, ax=axes[1], node_size=450, font_size=7,
                 node_color=[color_scc_cora[scc_ids_cora[n]] for n in view_cora],
                 cmap=plt.get_cmap("turbo", max(2, len(visible_scc_cora))),
                 edge_color="gray", arrows=True, arrowsize=12,
                 connectionstyle="arc3,rad=0.06")
axes[1].set_title("Misma vista: color por SCC del grafo completo")
axes[1].axis("off")
plt.tight_layout()
plt.show()

summary_cora = pd.DataFrame({
    "WCC": [len(sizes_wcc_cora), sizes_wcc_cora.max(),
            (sizes_wcc_cora == 1).sum(), sizes_wcc_cora.max()/n_cora],
    "SCC": [len(sizes_scc_cora), sizes_scc_cora.max(),
            (sizes_scc_cora == 1).sum(), sizes_scc_cora.max()/n_cora],
}, index=["Número de componentes", "Nodos en la mayor", "Componentes de un nodo", "Fracción en la mayor"])
display(summary_cora)
```

![Salida de la celda 46](entradas/bases-datos-grafos/gds/celda46-1.png)

```text
                                WCC          SCC
Número de componentes     78.000000  2526.000000
Nodos en la mayor       2485.000000    13.000000
Componentes de un nodo     0.000000  2404.000000
Fracción en la mayor       0.917651     0.004801
```

### Interpretación de Cora

**Resultados de la ejecución guardada:**

- **PageRank:** converge en 112 iteraciones. El nodo **683355** lidera con score **3,729** y cinco entradas. El nodo **683404**, con cuatro entradas, alcanza el segundo puesto. La correlación con el grado de entrada es **0,757**: contar entradas no basta para reproducir el ranking.
- **WCC:** hay **78 componentes**. La mayor contiene **2.485 de 2.708 nodos (91,8 %)**. Casi toda la red está conectada si ignoramos el sentido, pero quedan grupos separados.
- **SCC:** hay **2.526 componentes**, de las cuales **2.404** contienen un solo nodo y **122** contienen varios. La mayor tiene **13 nodos**. Hay ciclos, pero la mayoría de publicaciones no pertenece a un grupo grande con caminos de ida y vuelta.
- **Aislamiento:** no hay nodos aislados, aunque sí muchas SCC individuales. Esto demuestra que tener conexiones no garantiza un camino de regreso.

Estos valores describen el dataset y la orientación cargados; las tablas calculadas son la referencia si cambian los datos.

Con las tablas anteriores, responde:

1. ¿El nodo con mayor PageRank es también el que tiene más entradas? Si no, ¿cómo explica la fórmula esa diferencia?
2. ¿Qué porcentaje de publicaciones está en la mayor WCC? ¿Qué dice eso sobre la conexión global del dataset?
3. ¿Cuántas SCC tienen más de un nodo? ¿Qué indica sobre la existencia de caminos de ida y vuelta?
4. ¿Por qué una SCC de un nodo no significa necesariamente una publicación aislada?

**Idea práctica:** PageRank ordena nodos; WCC separa conjuntos sin conexión entre sí; SCC detecta conjuntos con alcance mutuo siguiendo las flechas. Ninguno de estos resultados demuestra por sí solo calidad científica o igualdad de tema.

Referencias: [carga de Cora](https://neo4j.com/docs/graph-data-science-client/current/common-datasets/), [PageRank](https://neo4j.com/docs/graph-data-science/current/algorithms/page-rank/), [WCC](https://neo4j.com/docs/graph-data-science/current/algorithms/wcc/) y [SCC](https://neo4j.com/docs/graph-data-science/current/algorithms/strongly-connected-components/).

## LastFM: gustos musicales y recomendaciones

Ahora tenemos **usuarios y artistas**. Queremos encontrar usuarios con gustos parecidos y proponer artistas que no aparecen en las escuchas del usuario elegido.

| Pregunta | Algoritmo | Resultado |
|---|---|---|
| ¿Quién escucha artistas parecidos a los míos? | Node Similarity | Similitud entre conjuntos de artistas |
| ¿Cómo resumimos la posición de cada nodo con números? | FastRP | Un vector o *embedding* por nodo |
| ¿Qué usuarios tienen vectores parecidos? | KNN | Los $k$ vecinos más similares de cada usuario |

Seguimos el formato de Karate y Cora: **datos, explicación, fórmula, cálculo, comprobación y gráfico**. Al final convertimos los vecinos similares en una lista de candidatos para recomendar.

### Carga del dataset de LastFM

LastFM contiene dos tipos de nodos (`User` y `Artist`) y tres tipos de relación: amistad (`IS_FRIEND`), escucha (`LISTEN_TO`) y etiquetado (`TAGGED`).

Cargamos la versión **no dirigida**. La relación usuario–artista podrá recorrerse en ambos sentidos para generar embeddings. GDS representará cada relación en los dos sentidos; eso no duplica las escuchas reales.

Para comparar gustos usaremos **solo `LISTEN_TO`**. No mezclaremos escuchar un artista con ser amigo de alguien o ponerle una etiqueta. En este ejemplo, una relación significa que el usuario escucha al artista: **no ponderamos por el número de reproducciones**, aunque el dataset incluya `weight`.

Los grafos se guardan en el catálogo en memoria de GDS, igual que los anteriores. Reutilizamos la conexión `gds` del principio del notebook.

```python
import numpy as np
import pandas as pd
import networkx as nx
import matplotlib.pyplot as plt
from IPython.display import display, Markdown

# Solo sustituimos los grafos de este bloque al volver a ejecutar la carga.
for name_lastfm in ["lastfm_escuchas_practica", "lastfm_practica"]:
    if gds.graph.exists(name_lastfm)["exists"]:
        gds.graph.drop(gds.graph.get(name_lastfm))
G_lastfm = gds.graph.load_lastfm(graph_name="lastfm_practica", undirected=True)
print(G_lastfm.name(), "|", G_lastfm.node_count(), "nodos |",
      G_lastfm.relationship_count(), "relaciones representadas")
print("Etiquetas:", G_lastfm.node_labels())
print("Tipos de relación:", G_lastfm.relationship_types())
print("Propiedades de relación:", G_lastfm.relationship_properties())

G_listen_lastfm, info_listen_lastfm = gds.graph.filter(
    "lastfm_escuchas_practica", G_lastfm, "*", "r:LISTEN_TO")
print("Grafo de trabajo:", G_listen_lastfm.relationship_types())
```

```text
lastfm_practica | 19914 nodos | 584060 relaciones representadas
Etiquetas: ['Artist', 'User']
Tipos de relación: ['TAGGED', 'IS_FRIEND', 'LISTEN_TO']
Propiedades de relación: TAGGED       [month, tagID, year, day, timestamp]
IS_FRIEND                                      []
LISTEN_TO                                [weight]
dtype: object
Grafo de trabajo: ['LISTEN_TO']
```

### Exploración: una red bipartita

El grafo de escuchas es **bipartito**: cada arista conecta un usuario con un artista. No contiene aristas usuario–usuario ni artista–artista.

Llamamos $U$ al conjunto de usuarios, $A$ al de artistas y $m$ al número de pares usuario–artista observados. La densidad es:

$$D=\frac{m}{|U|\,|A|}$$

Para contar cada par una sola vez, exportamos únicamente la orientación **usuario → artista**. Conservamos también los nodos sin escuchas en esta proyección y mostramos cuántos hay.

Las etiquetas de las tablas y figuras serán **U + nodeId** para usuarios y **A + nodeId** para artistas. El cargador no incluye nombres de artistas: los números son identificadores del grafo y no debemos tratarlos como nombres ni asumir que son los IDs originales del fichero externo.

```python
users_lastfm = gds.graph.nodeProperty.stream(G_listen_lastfm, "rawId", node_labels=["User"])
artists_lastfm = gds.graph.nodeProperty.stream(G_listen_lastfm, "rawId", node_labels=["Artist"])
user_ids_lastfm = set(users_lastfm["nodeId"].astype(int))
artist_ids_lastfm = set(artists_lastfm["nodeId"].astype(int))
edges_lastfm = gds.graph.relationships.stream(G_listen_lastfm)
listens_lastfm = edges_lastfm.loc[
    edges_lastfm["sourceNodeId"].isin(user_ids_lastfm),
    ["sourceNodeId", "targetNodeId"]].copy()
assert set(listens_lastfm["targetNodeId"]) <= artist_ids_lastfm
assert not user_ids_lastfm & artist_ids_lastfm
assert not listens_lastfm.duplicated().any()
assert 2 * len(listens_lastfm) == G_listen_lastfm.relationship_count()
history_lastfm = {u: set() for u in user_ids_lastfm}
history_lastfm.update(listens_lastfm.groupby("sourceNodeId")["targetNodeId"].agg(set).to_dict())
counts_lastfm = pd.Series({u: len(a) for u,a in history_lastfm.items()}, name="artistas")
print("Usuarios:", len(user_ids_lastfm), "| Artistas:", len(artist_ids_lastfm))
print("Pares de escucha únicos:", len(listens_lastfm))
print(f"Densidad: {len(listens_lastfm)/(len(user_ids_lastfm)*len(artist_ids_lastfm)):.3%}")
print("Usuarios sin escuchas:", int(counts_lastfm.eq(0).sum()))
print("Artistas sin escuchas:", len(artist_ids_lastfm - set(listens_lastfm["targetNodeId"])))
display(counts_lastfm.describe().round(2).to_frame())
target_lastfm = min(u for u in user_ids_lastfm if history_lastfm[u])
print(f"Usuario de ejemplo: U{target_lastfm}, con {len(history_lastfm[target_lastfm])} artistas")
```

```text
Usuarios: 1892 | Artistas: 18022
Pares de escucha únicos: 92834
Densidad: 0.272%
Usuarios sin escuchas: 0
Artistas sin escuchas: 390
       artistas
count   1892.00
mean      49.07
std        5.85
min        1.00
25%       50.00
50%       50.00
75%       50.00
max       50.00
Usuario de ejemplo: U2, con 50 artistas
```

### Visualización de las escuchas

Dibujamos un recorte: el usuario elegido, tres usuarios con los que comparte más artistas y hasta doce artistas de ese grupo. **Círculos = usuarios; cuadrados = artistas; líneas = escuchas registradas.**

Las posiciones se guardan para reutilizar esta vista. La selección favorece conexiones compartidas para que se puedan ver; no es una muestra representativa de toda LastFM. Los algoritmos usarán todo el grafo de escuchas.

```python
shared_lastfm = sorted(
    ((u, len(history_lastfm[target_lastfm] & history_lastfm[u]))
     for u in user_ids_lastfm if u != target_lastfm), key=lambda x: (-x[1], x[0]))
view_users_lastfm = [target_lastfm] + [u for u, _ in shared_lastfm[:3]]
artist_frequency_lastfm = pd.Series(
    [a for u in view_users_lastfm for a in history_lastfm[u]]).value_counts()
view_artists_lastfm = sorted(artist_frequency_lastfm.head(12).index.astype(int))
view_lastfm = nx.Graph()
view_lastfm.add_nodes_from(view_users_lastfm, kind="User")
view_lastfm.add_nodes_from(view_artists_lastfm, kind="Artist")
view_lastfm.add_edges_from((u,a) for u in view_users_lastfm
                          for a in view_artists_lastfm if a in history_lastfm[u])
pos_lastfm = {u: (0,y) for u,y in zip(view_users_lastfm, np.linspace(0,1,len(view_users_lastfm)))}
pos_lastfm.update({a: (1,y) for a,y in zip(view_artists_lastfm, np.linspace(0,1,len(view_artists_lastfm)))})
fig, ax = plt.subplots(figsize=(10, 8))
nx.draw_networkx_edges(view_lastfm, pos_lastfm, ax=ax, edge_color="gray", alpha=0.5)
nx.draw_networkx_nodes(view_lastfm, pos_lastfm, nodelist=view_users_lastfm,
                       node_color="lightsteelblue", node_size=950, ax=ax, label="Usuario")
nx.draw_networkx_nodes(view_lastfm, pos_lastfm, nodelist=view_artists_lastfm,
                       node_color="peachpuff", node_shape="s", node_size=350, ax=ax, label="Artista")
labels_lastfm = {n: ("U" if n in user_ids_lastfm else "A") + str(n) for n in view_lastfm}
label_pos_lastfm = {node: ((x + 0.06, y) if node in artist_ids_lastfm else (x, y))
                    for node, (x, y) in pos_lastfm.items()}
nx.draw_networkx_labels(view_lastfm, label_pos_lastfm,
                        labels={u: labels_lastfm[u] for u in view_users_lastfm}, font_size=8, ax=ax)
nx.draw_networkx_labels(view_lastfm, label_pos_lastfm,
                        labels={a: labels_lastfm[a] for a in view_artists_lastfm},
                        font_size=8, horizontalalignment="left", ax=ax)
ax.set_title("LastFM: un recorte de las escuchas registradas")
ax.margins(0.15)
ax.axis("off")
ax.legend(loc="upper center", ncol=2, markerscale=0.55)
plt.show()
```

![Salida de la celda 54](entradas/bases-datos-grafos/gds/celda54-1.png)

### Node Similarity: comparar artistas compartidos

Representamos los gustos de un usuario $u$ mediante el conjunto $N(u)$ de artistas que escucha. **Jaccard** compara la parte compartida con el total de artistas distintos:

$$J(u,v)=\frac{|N(u)\cap N(v)|}{|N(u)\cup N(v)|}$$

Si Ana escucha {A, B, C} y Luis {B, C, D}, comparten dos artistas de cuatro distintos: $J=2/4=0{,}5$. Un valor de 1 significa conjuntos iguales; 0, ningún artista compartido.

Usamos la variante filtrada de Node Similarity para devolver **solo pares usuario–usuario**, conservando los artistas como vecinos. Filtrar todo el grafo con `nodeLabels=["User"]` eliminaría precisamente los artistas necesarios para comparar gustos.

Guardamos hasta diez vecinos por usuario (`topK=10`) con similitud positiva. Jaccard es simétrico, pero estar en el top 10 de alguien no obliga a que esa persona esté en nuestro top 10.

```python
similarity_lastfm = gds.nodeSimilarity.filtered.stream(
    G_listen_lastfm, sourceNodeFilter="User", targetNodeFilter="User",
    similarityMetric="JACCARD", topK=10, similarityCutoff=1e-9, concurrency=1)
similarity_lastfm = similarity_lastfm.sort_values(
    ["node1", "similarity", "node2"], ascending=[True, False, True])
assert set(similarity_lastfm["node1"]) <= user_ids_lastfm
assert set(similarity_lastfm["node2"]) <= user_ids_lastfm
assert (similarity_lastfm["node1"] != similarity_lastfm["node2"]).all()
assert similarity_lastfm.groupby("node1").size().max() <= 10
assert similarity_lastfm["similarity"].between(0,1).all()

# Comprobación independiente de todos los scores devueltos, con conjuntos de Python.
def jaccard_lastfm(u, v):
    union = history_lastfm[u] | history_lastfm[v]
    return len(history_lastfm[u] & history_lastfm[v]) / len(union) if union else 0.0
manual_jaccard_lastfm = np.array([
    jaccard_lastfm(row.node1, row.node2) for row in similarity_lastfm.itertuples()])
assert np.allclose(similarity_lastfm["similarity"], manual_jaccard_lastfm)
top_jaccard_lastfm = similarity_lastfm[similarity_lastfm["node1"] == target_lastfm].copy()
top_jaccard_lastfm["compartidos"] = [len(history_lastfm[target_lastfm] & history_lastfm[v])
                                    for v in top_jaccard_lastfm["node2"]]
print("Pares devueltos:", len(similarity_lastfm), "| Todos los scores coinciden con Python")
display(top_jaccard_lastfm)
```

```text
 Filtered Node Similarity:  14%|#4        | 14.21/100 [00:00<?, ?%/s]
Pares devueltos: 18818 | Todos los scores coinciden con Python
   node1  node2  similarity  compartidos
2      2    243    0.136364           12
0      2    959    0.136364           12
1      2   1514    0.136364           12
6      2     43    0.123596           11
4      2   1225    0.123596           11
3      2   1327    0.123596           11
5      2   1454    0.123596           11
7      2    117    0.111111           10
8      2    137    0.098901            9
9      2    540    0.098901            9
```

**Cómo leer las figuras:** las barras ordenan los vecinos del usuario de ejemplo por Jaccard. A la derecha, la matriz reutiliza los usuarios y artistas del recorte anterior: una celda azul indica una escucha registrada.

Filas parecidas ayudan a entender qué significa compartir vecinos. El score se calcula con **todos** los artistas de cada usuario, no solo con las doce columnas visibles.

```python
fig, axes = plt.subplots(1, 2, figsize=(15, 6))
bars_lastfm = top_jaccard_lastfm.sort_values("similarity")
axes[0].barh("U" + bars_lastfm["node2"].astype(str), bars_lastfm["similarity"], color="steelblue")
axes[0].set(xlim=(0,1), xlabel="Jaccard", title=f"Usuarios similares a U{target_lastfm}")
matrix_lastfm = np.array([[int(a in history_lastfm[u]) for a in view_artists_lastfm]
                          for u in view_users_lastfm])
axes[1].imshow(matrix_lastfm, cmap="Blues", vmin=0, vmax=1, aspect="auto")
axes[1].set_xticks(range(len(view_artists_lastfm)), [f"A{a}" for a in view_artists_lastfm], rotation=60)
axes[1].set_yticks(range(len(view_users_lastfm)), [f"U{u}" for u in view_users_lastfm])
axes[1].set_title("Mismas escuchas del recorte: azul = conexión")
plt.tight_layout()
plt.show()
```

![Salida de la celda 58](entradas/bases-datos-grafos/gds/celda58-1.png)

### FastRP: resumir la red en un vector

FastRP asigna a cada nodo una lista de números llamada **embedding**. En lugar de guardar una columna por cada posible vecino, resumimos su entorno en **128 valores**:

$$\mathbf{z}_u\in\mathbb{R}^{128}$$

La idea es comenzar con vectores aleatorios, combinar información de los vecinos y repetir el proceso. Como esquema intuitivo de una propagación sin pesos:

$$\mathbf{h}_u^{(t)}=\frac{1}{|N(u)|}\sum_{v\in N(u)}\mathbf{h}_v^{(t-1)}$$

FastRP combina versiones normalizadas de esas representaciones; esta fórmula explica la propagación, no todos los detalles internos.

En nuestra red bipartita, **dos saltos** siguen usuario → artista → usuario. Usamos `iterationWeights=[0, 1, 0, 1]` para dar peso a las representaciones de los pasos 2 y 4. Es una elección didáctica para comparar usuarios; no afirmamos que sea la mejor configuración posible.

Fijamos semilla y un solo hilo para reproducibilidad. `mutate` guarda `embedding_lastfm` **en el grafo de GDS en memoria**, donde después lo leerá KNN. Un valor de una dimensión aislada no significa «gusto por el rock» ni otra característica musical identificable.

```python
# Permite repetir esta celda sin volver a cargar todo el dataset.
if "embedding_lastfm" in G_listen_lastfm.node_properties("User"):
    gds.graph.nodeProperties.drop(G_listen_lastfm, ["embedding_lastfm"])
stats_fastrp_lastfm = gds.fastRP.mutate(
    G_listen_lastfm, embeddingDimension=128, iterationWeights=[0.0, 1.0, 0.0, 1.0],
    randomSeed=42, concurrency=1, mutateProperty="embedding_lastfm")
print("Embeddings guardados:", stats_fastrp_lastfm["nodePropertiesWritten"])
embeddings_lastfm = gds.graph.nodeProperty.stream(
    G_listen_lastfm, "embedding_lastfm", node_labels=["User"]).sort_values("nodeId")
embedding_ids_lastfm = embeddings_lastfm["nodeId"].astype(int).to_numpy()
X_lastfm = np.stack(embeddings_lastfm["propertyValue"].to_numpy())
assert X_lastfm.shape == (len(user_ids_lastfm), 128)
assert np.isfinite(X_lastfm).all()
norms_lastfm = np.linalg.norm(X_lastfm, axis=1)
assert (norms_lastfm > 0).all(), "Hay usuarios sin vector útil para comparar con coseno."
unit_lastfm = X_lastfm / norms_lastfm[:, None]
embedding_index_lastfm = {int(u): i for i,u in enumerate(embedding_ids_lastfm)}
print("Matriz de usuarios:", X_lastfm.shape, "| Vectores finitos y no nulos: True")
display(pd.DataFrame(X_lastfm[:5,:8], index=embedding_ids_lastfm[:5],
                     columns=[f"dim_{i}" for i in range(8)]))
```

```text
 FastRP:   3%|2         | 2.61/100 [00:00<?, ?%/s]
Embeddings guardados: 19914
Matriz de usuarios: (1892, 128) | Vectores finitos y no nulos: True
      dim_0     dim_1     dim_2     dim_3     dim_4     dim_5     dim_6  \
2 -0.062537  0.039025 -0.087274 -0.270120 -0.288913 -0.324771  0.037846   
3  0.005780 -0.017802 -0.343155 -0.331384  0.001099 -0.004099  0.007383   
4  0.143803 -0.036730  0.112500  0.002066 -0.050085 -0.125174 -0.000297   
5  0.448873  0.041262  0.051756 -0.075026  0.142722 -0.385102  0.140497   
6  0.130368  0.050239 -0.077953 -0.016053 -0.016826 -0.007684  0.004284   

      dim_7  
2  0.509203  
3  0.001716  
4  0.190381  
5  0.288893  
6  0.048353
```

**Cómo leer el gráfico de FastRP:** reducimos los vectores de los usuarios a dos dimensiones mediante PCA, solo para dibujarlos. El porcentaje de los ejes indica cuánta variación conserva la vista.

Cada punto es un usuario. Dos puntos cercanos tienen proyecciones parecidas, pero la reducción pierde información. **KNN comparará las 128 dimensiones**, no las distancias de esta figura. Guardamos las coordenadas para señalar después los vecinos encontrados.

```python
# PCA con NumPy sobre los embeddings normalizados; sin instalar más bibliotecas.
centered_lastfm = unit_lastfm - unit_lastfm.mean(axis=0)
_, singular_lastfm, vt_lastfm = np.linalg.svd(centered_lastfm, full_matrices=False)
coords_lastfm = centered_lastfm @ vt_lastfm[:2].T
variance_lastfm = singular_lastfm[:2]**2 / (singular_lastfm**2).sum()
target_index_lastfm = embedding_index_lastfm[target_lastfm]
fig, ax = plt.subplots(figsize=(9, 7))
ax.scatter(coords_lastfm[:,0], coords_lastfm[:,1], s=12, color="lightsteelblue", alpha=0.5)
ax.scatter(*coords_lastfm[target_index_lastfm], s=130, color="darkorange", label=f"U{target_lastfm}")
ax.set(xlabel=f"PC1 ({variance_lastfm[0]:.1%})", ylabel=f"PC2 ({variance_lastfm[1]:.1%})",
       title="FastRP: proyección 2D de los usuarios (PCA)")
ax.legend()
plt.show()
print(f"Variación conservada en 2D: {variance_lastfm.sum():.1%}")
```

![Salida de la celda 62](entradas/bases-datos-grafos/gds/celda62-1.png)

```text
Variación conservada en 2D: 14.2%
```

### KNN: buscar usuarios con embeddings parecidos

KNN devuelve hasta $k$ vecinos por usuario según una medida de similitud. Aquí usamos **coseno**:

$$\cos(\mathbf{z}_u,\mathbf{z}_v)=\frac{\mathbf{z}_u\cdot\mathbf{z}_v}{\|\mathbf{z}_u\|\,\|\mathbf{z}_v\|}$$

GDS transforma el coseno, que está entre −1 y 1, a un score entre 0 y 1:

$$s_{KNN}(u,v)=\frac{1+\cos(\mathbf{z}_u,\mathbf{z}_v)}{2}$$

Un score de 0,5 equivale a coseno 0; **no significa un 50 % de artistas compartidos**. Tampoco es una probabilidad de que guste una recomendación.

Buscamos diez vecinos y comparamos **solo usuarios**. En este paso sí podemos usar `nodeLabels=["User"]`: los embeddings ya contienen la información del grafo completo de escuchas.

La búsqueda KNN de GDS es **aproximada**: un score correcto no garantiza haber encontrado todos los mejores vecinos. Comprobaremos los scores con NumPy y contrastaremos el top 10 del usuario de ejemplo con una búsqueda exhaustiva.

```python
knn_lastfm = gds.knn.stream(
    G_listen_lastfm, nodeLabels=["User"], nodeProperties={"embedding_lastfm": "COSINE"},
    topK=10, sampleRate=1.0, deltaThreshold=0.0, maxIterations=100,
    randomSeed=42, concurrency=1)
knn_lastfm = knn_lastfm.sort_values(["node1","similarity","node2"], ascending=[True,False,True])
assert set(knn_lastfm["node1"]) <= user_ids_lastfm and set(knn_lastfm["node2"]) <= user_ids_lastfm
assert knn_lastfm.groupby("node1").size().eq(10).all()
assert knn_lastfm["node1"].nunique() == len(user_ids_lastfm)
assert (knn_lastfm["node1"] != knn_lastfm["node2"]).all()
i_lastfm = knn_lastfm["node1"].map(embedding_index_lastfm).to_numpy()
j_lastfm = knn_lastfm["node2"].map(embedding_index_lastfm).to_numpy()
cosine_check_lastfm = (1 + np.sum(unit_lastfm[i_lastfm]*unit_lastfm[j_lastfm], axis=1))/2
assert np.allclose(knn_lastfm["similarity"], cosine_check_lastfm, atol=1e-6)
top_knn_lastfm = knn_lastfm[knn_lastfm["node1"] == target_lastfm].copy()
top_knn_lastfm["jaccard_real"] = [jaccard_lastfm(target_lastfm,v) for v in top_knn_lastfm["node2"]]
exact_scores_lastfm = (1 + unit_lastfm @ unit_lastfm[target_index_lastfm])/2
exact_scores_lastfm[target_index_lastfm] = -np.inf
threshold_lastfm = np.sort(exact_scores_lastfm)[-10]
hits_lastfm = sum(exact_scores_lastfm[embedding_index_lastfm[int(v)]] >= threshold_lastfm - 1e-6
                  for v in top_knn_lastfm["node2"])
print("Pares KNN:", len(knn_lastfm), "| Todos los scores coinciden con NumPy")
print(f"Vecinos del ejemplo dentro del umbral del top 10 exacto: {hits_lastfm}/10 (admite empates)")
display(top_knn_lastfm)
```

```text
 Knn:   1%|1         | 1.0/100 [00:00<?, ?%/s]
Pares KNN: 18920 | Todos los scores coinciden con NumPy
Vecinos del ejemplo dentro del umbral del top 10 exacto: 10/10 (admite empates)
   node1  node2  similarity  jaccard_real
0      2   1514    0.792116      0.136364
1      2   1454    0.773410      0.123596
2      2    568    0.765837      0.075269
3      2    275    0.760186      0.075269
4      2   1010    0.756360      0.098901
5      2    699    0.754544      0.041667
6      2    480    0.734506      0.086957
7      2   1585    0.730548      0.098901
8      2   1102    0.728275      0.075269
9      2    117    0.724112      0.111111
```

**Cómo leer la comparación:** a la izquierda aparecen los diez vecinos KNN; a la derecha se destacan sobre la misma proyección PCA anterior. Las posiciones no cambian.

La columna `jaccard_real` responde a otra pregunta: cuántos artistas comparten realmente. Un vecino puede tener un embedding parecido por conexiones indirectas y un Jaccard menor. Los scores de ambos métodos usan escalas e información distintas; comparamos sus vecinos, no sus valores como si fueran equivalentes.

```python
fig, axes = plt.subplots(1, 2, figsize=(15, 6))
bars_knn_lastfm = top_knn_lastfm.sort_values("similarity")
axes[0].barh("U"+bars_knn_lastfm["node2"].astype(str), bars_knn_lastfm["similarity"], color="steelblue")
axes[0].set(xlim=(0,1), xlabel="Coseno normalizado de GDS", title=f"KNN: vecinos de U{target_lastfm}")
axes[1].scatter(coords_lastfm[:,0], coords_lastfm[:,1], s=10, color="lightgray", alpha=0.4)
neighbor_indices_lastfm = [embedding_index_lastfm[int(u)] for u in top_knn_lastfm["node2"]]
axes[1].scatter(coords_lastfm[neighbor_indices_lastfm,0], coords_lastfm[neighbor_indices_lastfm,1],
                s=65, color="steelblue", label="Vecinos KNN")
axes[1].scatter(*coords_lastfm[target_index_lastfm], s=130, color="darkorange", label=f"U{target_lastfm}")
axes[1].set(xlabel=f"PC1 ({variance_lastfm[0]:.1%})", ylabel=f"PC2 ({variance_lastfm[1]:.1%})",
            title="Misma PCA: usuario y vecinos en 128 dimensiones")
axes[1].legend()
plt.tight_layout()
plt.show()
overlap_lastfm = set(top_jaccard_lastfm["node2"]) & set(top_knn_lastfm["node2"])
print(f"Vecinos compartidos por los dos top 10: {len(overlap_lastfm)}")
display(pd.DataFrame({"Node Similarity (Jaccard)": top_jaccard_lastfm["node2"].to_list(),
                      "FastRP + KNN": top_knn_lastfm["node2"].to_list()}))
```

![Salida de la celda 66](entradas/bases-datos-grafos/gds/celda66-1.png)

```text
Vecinos compartidos por los dos top 10: 3
   Node Similarity (Jaccard)  FastRP + KNN
0                        243          1514
1                        959          1454
2                       1514           568
3                         43           275
4                       1225          1010
5                       1327           699
6                       1454           480
7                        117          1585
8                        137          1102
9                        540           117
```

### Aplicación: proponer artistas nuevos para el usuario

Tomamos los diez vecinos KNN y reunimos los artistas que escuchan. Excluimos los que ya aparecen en el historial del usuario elegido. Cada vecino suma su similitud a los artistas que aporta:

$$R(u,a)=\sum_{v\in K(u)}s_{KNN}(u,v)\,\mathbb{1}[a\in N(v)],\qquad a\notin N(u)$$

$K(u)$ es la lista de vecinos de $u$ y $\mathbb{1}$ vale 1 si el vecino escucha al artista y 0 si no. **Ejemplo:** si dos vecinos con similitudes 0,9 y 0,8 escuchan al artista, este recibe $R=1,7$.

Esta suma sirve para ordenar candidatos; no es una probabilidad. Que un artista no aparezca en el historial no demuestra que el usuario no lo conozca. Como no reservamos escuchas para evaluar, esta práctica ilustra el mecanismo y **no mide la calidad predictiva** del recomendador.

```python
contributions_lastfm = []
for row in top_knn_lastfm.itertuples():
    for artist in history_lastfm[row.node2] - history_lastfm[target_lastfm]:
        contributions_lastfm.append((artist, row.node2, row.similarity))
candidates_lastfm = pd.DataFrame(contributions_lastfm, columns=["artistId","neighborId","similarity"])
recommendations_lastfm = (candidates_lastfm.groupby("artistId")
    .agg(score=("similarity","sum"), vecinos=("neighborId","nunique"))
    .reset_index().sort_values(["score","artistId"], ascending=[False,True]))
assert not set(recommendations_lastfm["artistId"]) & history_lastfm[target_lastfm]
assert set(recommendations_lastfm["artistId"]) <= artist_ids_lastfm
display(recommendations_lastfm.head(10))
rec_plot_lastfm = recommendations_lastfm.head(10).sort_values("score")
fig, ax = plt.subplots(figsize=(9, 5))
ax.barh("A"+rec_plot_lastfm["artistId"].astype(str), rec_plot_lastfm["score"], color="steelblue")
ax.set(xlabel="Suma de similitudes de vecinos", title=f"Candidatos para U{target_lastfm}: sin escuchas ya registradas")
plt.tight_layout()
plt.show()
```

```text
     artistId     score  vecinos
14      10187  6.791621        9
100     10993  6.067508        8
19      10193  6.025784        8
103     10997  5.295236        7
106     11001  5.280716        7
174     11892  4.560730        6
114     11014  4.540692        6
113     11013  4.509555        6
104     10998  4.503120        6
5       10159  4.477307        6
```

![Salida de la celda 68](entradas/bases-datos-grafos/gds/celda68-1.png)

### Interpretación de LastFM

Las cifras de la siguiente celda se calculan con esta ejecución. Permiten explicar el ejemplo sin confundir tres resultados distintos: **Jaccard compara conjuntos, FastRP crea vectores y KNN busca vecinos en esos vectores**.

```python
best_j_lastfm = top_jaccard_lastfm.iloc[0]
best_k_lastfm = top_knn_lastfm.iloc[0]
display(Markdown(
    f"- **Datos:** {len(user_ids_lastfm):,} usuarios, {len(artist_ids_lastfm):,} artistas y "
    f"{len(listens_lastfm):,} pares de escucha únicos.\n"
    f"- **Node Similarity:** para U{target_lastfm}, el primer vecino devuelto es "
    f"U{int(best_j_lastfm.node2)}, con Jaccard **{best_j_lastfm.similarity:.3f}** y "
    f"**{int(best_j_lastfm.compartidos)} artistas compartidos**.\n"
    f"- **FastRP:** cada usuario queda representado por **128 valores**. La PCA mostrada conserva "
    f"solo **{variance_lastfm.sum():.1%}** de la variación: el dibujo no sustituye la comparación completa.\n"
    f"- **KNN:** el primer vecino devuelto es U{int(best_k_lastfm.node2)}, con score "
    f"**{best_k_lastfm.similarity:.3f}** y Jaccard real **{best_k_lastfm.jaccard_real:.3f}**. "
    f"Los dos top 10 comparten **{len(overlap_lastfm)} usuarios**.\n"
    f"- **Comprobación:** todos los scores de Jaccard y coseno coinciden con los cálculos independientes; "
    f"**{hits_lastfm}/10** vecinos KNN del ejemplo alcanzan el umbral del top 10 exhaustivo.\n"
    f"- **Recomendación:** obtenemos **{len(recommendations_lastfm)} artistas candidatos** sin repetir "
    f"los que ya figuran en las escuchas de U{target_lastfm}. Son propuestas, no aciertos comprobados."
))
```

```text
<IPython.core.display.Markdown object>
```

**Para discutir en clase:** ¿por qué cambian los vecinos al pasar de Jaccard a embeddings? ¿Qué cambiaría si ponderáramos las relaciones por reproducciones? ¿Cómo reservarías escuchas para evaluar si las recomendaciones recuperan artistas que realmente interesan al usuario?

Referencias: [dataset LastFM](https://neo4j.com/docs/graph-data-science-client/current/common-datasets/), [Node Similarity filtrado](https://neo4j.com/docs/graph-data-science/current/algorithms/filtered-node-similarity/), [FastRP](https://neo4j.com/docs/graph-data-science/current/machine-learning/node-embeddings/fastrp/) y [KNN](https://neo4j.com/docs/graph-data-science/current/algorithms/knn/).
