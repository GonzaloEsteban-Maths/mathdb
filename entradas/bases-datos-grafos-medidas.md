<!-- notebook -->
# Notebook: medidas_grafo.ipynb

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/11anopnhNqUWGZHSuOnjOZ3BDb2wHOc0K)*

## Medir un grafo: de Cypher a NetworkX

Ironhack · Data Science · MovieLens en Neo4j Desktop

### 0 · Conexión

```python
import pandas as pd
import networkx as nx
import matplotlib.pyplot as plt
from neo4j import GraphDatabase
%config InlineBackend.figure_format = "retina"
pd.set_option("display.max_colwidth", 90)

URI = "bolt://localhost:7687"
AUTH = ("neo4j", "contraseña")      # la de vuestra instancia movielens-crud
driver = GraphDatabase.driver(URI, auth=AUTH)
driver.verify_connectivity()

def leer(cypher, **params):
    """Ejecuta una consulta Cypher y devuelve el resultado como DataFrame."""
    return driver.execute_query(cypher, params, database_="neo4j",
                                result_transformer_=lambda r: r.to_df())
```

### 1 · Distribución de grado

```python
grado = leer("""
MATCH (u:User)
RETURN u.userId AS usuario, COUNT { (u)-[:RATED]->() } AS grado
""")
grado["grado"].describe().round(1)
```

```text
count     610.0
mean      165.3
std       269.5
min        20.0
25%        35.0
50%        70.5
75%       168.0
max      2698.0
Name: grado, dtype: float64
```

```python
fig, ax = plt.subplots(figsize=(8, 3.6))
ax.hist(grado["grado"], bins=60, color="#2f6db5", edgecolor="white", linewidth=0.6)
ax.axvline(grado["grado"].median(), color="#333333", linestyle="--", linewidth=1.2)
ax.text(grado["grado"].median() + 30, ax.get_ylim()[1] * 0.85,
        f"mediana = {grado['grado'].median():.0f}", fontsize=10)
ax.set_xlabel("Películas valoradas (grado)")
ax.set_ylabel("Usuarios")
ax.set_title("Grado de los usuarios: muchos con poco, pocos con mucho", loc="left")
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="y", color="#e5e5e5"); ax.set_axisbelow(True)
plt.show()
```

![Salida de la celda 7](entradas/bases-datos-grafos/medidas/celda7-1.png)

### 2 · El grafo Movie–Movie

```python
aristas = leer("""
MATCH (a:Movie)-[c:CO_RATED]->(b:Movie)
RETURN a.title AS origen, b.title AS destino, c.peso AS peso
""")
aristas.sort_values("peso", ascending=False).head()
```

```text
                        origen                   destino  peso
7550  The Shawshank Redemption              Forrest Gump   231
6865              Pulp Fiction              Forrest Gump   230
6856              Pulp Fiction  The Shawshank Redemption   222
6903              Pulp Fiction  The Silence of the Lambs   207
7588  The Shawshank Redemption  The Silence of the Lambs   199
```

```python
G = nx.from_pandas_edgelist(aristas, "origen", "destino", edge_attr="peso")

print("Nodos:   ", G.number_of_nodes())
print("Aristas: ", G.number_of_edges())
print("Densidad:", round(nx.density(G), 3))
```

```text
Nodos:    450
Aristas:  38035
Densidad: 0.376
```

### 3 · PageRank

```python
pelis = leer("""
MATCH (m:Popular50)
RETURN m.title AS titulo, m.year AS anio, COUNT { (m)<-[:RATED]-() } AS votos
""").set_index("titulo")

pr = pd.Series(nx.pagerank(G, weight="peso"), name="pagerank")
ranking = pelis.join(pr)
ranking["puesto_votos"] = ranking["votos"].rank(ascending=False, method="min").astype(int)
ranking.sort_values("pagerank", ascending=False).head(10).round(4)
```

```text
                                                anio  votos  pagerank  \
titulo                                                                  
Forrest Gump                                    1994    329    0.0089   
Pulp Fiction                                    1994    307    0.0082   
The Matrix                                      1999    278    0.0079   
The Shawshank Redemption                        1994    317    0.0078   
Star Wars: Episode IV - A New Hope              1977    251    0.0076   
The Silence of the Lambs                        1991    279    0.0074   
Jurassic Park                                   1993    238    0.0072   
Star Wars: Episode V - The Empire Strikes Back  1980    211    0.0069   
Star Wars: Episode VI - Return of the Jedi      1983    196    0.0066   
Terminator 2: Judgment Day                      1991    224    0.0065   

                                                puesto_votos  
titulo                                                        
Forrest Gump                                               1  
Pulp Fiction                                               3  
The Matrix                                                 5  
The Shawshank Redemption                                   2  
Star Wars: Episode IV - A New Hope                         6  
The Silence of the Lambs                                   4  
Jurassic Park                                              7  
Star Wars: Episode V - The Empire Strikes Back            13  
Star Wars: Episode VI - Return of the Jedi                21  
Terminator 2: Judgment Day                                 9
```

### 4 · Comunidades (Louvain)

```python
comunidades = nx.community.louvain_communities(G, weight="peso", seed=42)

resumen = []
for i, c in enumerate(sorted(comunidades, key=len, reverse=True)):
    sub = pelis.loc[list(c)]
    resumen.append({"comunidad": i, "películas": len(c),
                    "año mediano": int(sub["anio"].median()),
                    "ejemplos": ", ".join(sub.sort_values("votos", ascending=False).index[:2])})
pd.DataFrame(resumen).set_index("comunidad")
```

```text
           películas  año mediano  \
comunidad                           
0                179         1988   
1                156         2004   
2                115         1994   

                                                                                     ejemplos  
comunidad                                                                                      
0          Star Wars: Episode IV - A New Hope, Star Wars: Episode V - The Empire Strikes Back  
1                                                                      The Matrix, Fight Club  
2                                                      Forrest Gump, The Shawshank Redemption
```

### 5 · Recomendador con Jaccard

```python
vistas = leer("""
MATCH (u:User)-[r:RATED]->(m:Movie)
RETURN u.userId AS usuario, m.movieId AS movieId, m.title AS titulo, r.rating AS nota
""")
conjuntos = vistas.groupby("usuario")["movieId"].apply(set)

def jaccard(a, b):
    return len(a & b) / len(a | b)

yo = 1
similares = (conjuntos.drop(yo)
             .apply(lambda s: jaccard(s, conjuntos[yo]))
             .sort_values(ascending=False)
             .head(10)
             .rename("jaccard"))
similares.round(3)
```

```text
usuario
313    0.230
330    0.204
452    0.199
266    0.194
45     0.188
57     0.188
469    0.187
577    0.187
135    0.186
39     0.181
Name: jaccard, dtype: float64
```

```python
candidatas = vistas[vistas["usuario"].isin(similares.index)
                    & (vistas["nota"] >= 4.5)
                    & ~vistas["movieId"].isin(conjuntos[yo])]

(candidatas.groupby("titulo")["usuario"].nunique()
           .rename("apoyos")
           .sort_values(ascending=False)
           .head(8))
```

```text
titulo
The Godfather                   6
The Sixth Sense                 5
Jaws                            5
Aliens                          5
Blade Runner                    5
There's Something About Mary    4
Gattaca                         4
Contact                         4
Name: apoyos, dtype: int64
```

### 6 · Escribir los resultados en Neo4j

```python
comunidad = {t: i for i, c in enumerate(sorted(comunidades, key=len, reverse=True)) for t in c}
filas = [{"titulo": t, "pr": round(v, 5), "comunidad": comunidad[t]} for t, v in pr.items()]

driver.execute_query("""
UNWIND $filas AS fila
MATCH (m:Popular50 {title: fila.titulo})
SET m.pagerank = fila.pr,
    m.comunidad = fila.comunidad
""", filas=filas, database_="neo4j")
```

```text
EagerResult(records=[], summary=<neo4j._work.summary.ResultSummary object at 0x000002C794145670>, keys=[])
```

```python
driver.close()
```
