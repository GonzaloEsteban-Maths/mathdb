<!-- etiquetas: bases de datos, modelado de datos, grafos -->

# Bases de datos de grafos

*Septiembre–noviembre 2026 · Docencia Laner (Arquitecturas de datos) e Ironhack (Sistemas de apoyo a la decisión) · Carpetas en Drive: [Laner](https://drive.google.com/drive/folders/1Ad5NstppQQRe8Fj3cSxHq8yKDktxaI1Z), [Ironhack · CRUD](https://drive.google.com/drive/folders/1JinroG2_cR4h5mrEKMdY19kNo3ssg5qB), [Ironhack · medidas](https://drive.google.com/drive/folders/1XtRkj6QIYhSQuie7ZUmPFa4-Ur4L9WRz)*

Neo4j y Cypher de cero a CRUD, y después cómo medir un grafo: grado, densidad, caminos, PageRank, comunidades y similitud, primero con Cypher y NetworkX sobre MovieLens y luego con Graph Data Science sobre Karate Club, Cora y LastFM. Resultado más llamativo: en MovieLens, Louvain no agrupa las películas por género sino **por época**.

## Materiales

| Material | Qué es |
|---|---|
| [Bases de datos de grafos: Neo4j y Cypher](https://drive.google.com/file/d/1xAoaMc1IMVtaeef09gGHnTJ5eZyF47Jv/view) | Guía en PDF, 15 págs.: sesión de 2 horas sobre una red social de 20 nodos, 13 miniejercicios y 7 de repaso con soluciones |
| [crear-datos.cypher](https://drive.google.com/file/d/1cgNzslAioDvUZSpaJ6rER4oL0pc76hwJ/view) | Script que crea la red social de la guía |
| [MovieLens: 36 ejercicios de Cypher](https://drive.google.com/file/d/1I5ioLvgBT0byACOo3Hx5J8lYRhanlqil/view) | Enunciados en seis bloques, de filtros a `EXPLAIN` y `PROFILE` |
| [CRUD en Cypher con Neo4j Desktop](https://drive.google.com/file/d/1Dw3Lz8V-T3bgK9A8D6TxDUQ7Y7woeVTD/view) | Presentación, 44 diapositivas: carga de MovieLens con Import y operaciones Create, Read, Update y Delete |
| [Medir un grafo: de Cypher a NetworkX](https://drive.google.com/file/d/1Ter5WIW8Jd-uy_uDcJGwZE-1OPbJFL2A/view) | Presentación, 34 diapositivas: medidas en Cypher, proyección película–película y análisis en Python |
| [medidas_grafo.ipynb](#bases-datos-grafos-medidas) | Notebook de la sesión anterior: grado, PageRank, Louvain y recomendador con Jaccard |
| [Práctica de Graph Data Science](https://drive.google.com/file/d/1azK-BhuaUqyott3pkm2pqUToccflQQQF/view) | Enunciado en dos partes: algoritmos sobre datasets pequeños y caminos sobre redes urbanas |
| [Soluciones_parte_1.ipynb](#bases-datos-grafos-gds) | Soluciones de la primera parte con GDS: Karate Club, Cora y LastFM |
| [Datos de MovieLens](https://drive.google.com/drive/folders/1xaXeF6wRLHPtW-UyElxwq6dmdG_d6PeM) | Versión *small* de GroupLens, con `movie_genres.csv` preparado para la carga |
| [*The Practitioner's Guide to Graph Data*](https://drive.google.com/file/d/1_5B3evFY1cDK-t-n8VK6yiEifQFB_lsR/view) | Libro de referencia: Gosnell y Broecheler, O'Reilly |

## Ideas clave

**Nodos y relaciones almacenadas.** Un grafo guarda las cosas (nodos con **etiqueta** y **propiedades**) y cómo se conectan (relaciones con **tipo**, **dirección** y propiedades). Las relaciones están guardadas físicamente, no se calculan con un JOIN al consultar, y por eso añadir saltos apenas encarece la consulta. Compensa cuando las conexiones importan tanto como los datos: redes sociales, recomendaciones, fraude o logística.

![Esquema de la red social de ejemplo: el nodo Usuario se une consigo mismo con SIGUE y con Publicacion mediante PUBLICA y LE_GUSTA; Publicacion apunta a Tema con TRATA_SOBRE](entradas/bases-datos-grafos/esquema-red-social.png)

*Esquema de la red social de la guía de Neo4j y Cypher (pág. 3): 8 usuarios, 8 publicaciones, 4 temas y 46 relaciones.*

**Consultar es dibujar el patrón.** `MATCH (a:Usuario {nombre:'Ane'})-[:PUBLICA]->(p)<-[:LE_GUSTA]-(otro)` se lee tal cual: «quién da me gusta a lo que publica Ane». `-[:SIGUE*1..2]->` recorre entre uno y dos saltos, algo que en SQL exige un JOIN por salto. Con `WHERE NOT (ane)-[:LE_GUSTA]->(p)` se tiene un recomendador colaborativo en dos líneas.

**Modelar para la consulta.** En MovieLens, el género pasa a ser un **nodo** y no una lista dentro de la película, y la valoración es una **relación** con nota y fecha, porque no existe sin usuario y película.

![Modelo de MovieLens en Neo4j: User se une a Movie con RATED (rating, timestamp) y TAGGED (tag, timestamp); Movie se une a Genre con IN_GENRE](entradas/bases-datos-grafos/modelo-movielens.png)

*Modelo que se construye con Neo4j Import (CRUD en Cypher, diapositiva 6).*

**CRUD sin sorpresas.**

- `CREATE` crea siempre; `MERGE` crea solo si no existe. En `MERGE` va solo la clave, y el resto con `ON CREATE SET` u `ON MATCH SET`.
- Un `MERGE` de un patrón completo intenta crearlo entero, también la película que ya existe: primero se busca con `MATCH` y luego se une con `MERGE`.
- `SET n += {...}` añade propiedades; `SET n = {...}` **las sustituye todas** y puede borrar la clave del nodo.
- `DELETE` falla si el nodo tiene relaciones; `DETACH DELETE` las borra antes. Conviene ejecutar la misma consulta con `RETURN` antes de borrar.
- Import detecta el tipo de cada columna con las primeras filas: como en `ratings.csv` todas empiezan por el usuario 1, `userId` sale como *boolean* y los 610 usuarios se fusionan en uno.

**Medidas básicas.** El **grado** es el número de relaciones de un nodo. En MovieLens la media es 165 valoraciones por usuario, pero la mediana es 70 y el máximo 2.698: una cola larga, como en casi todas las redes reales. La **densidad** de un grafo bipartito se calcula sobre los pares posibles entre los dos tipos de nodo:

$$\text{densidad} = \frac{m}{|U|\cdot|M|} = \frac{100.836}{610 \cdot 9.742} \approx 1{,}7\,\%$$

**El grafo que analizamos no es el que guardamos.** PageRank o Louvain sobre usuario–película mezclan dos tipos de nodo. Se **proyecta**: dos películas se unen si las han valorado los mismos usuarios, con peso igual al número de usuarios en común. Sin umbral sale un grafo casi completo; con 450 películas de al menos 50 votos y un peso mínimo de 30 quedan 38.035 aristas.

![Proyección de un grafo bipartito: los usuarios U1, U2 y U3 valoran las películas A, B y C; en el grafo proyectado A y B se unen con peso 2 y B y C con peso 1](entradas/bases-datos-grafos/proyeccion.png)

*De bipartito a película–película (Medir un grafo, diapositiva 11).*

**PageRank, Louvain y Jaccard.**

- **PageRank** es la fracción del tiempo que un paseante aleatorio pasa en cada nodo: un nodo importa si lo apuntan nodos importantes. Sobre el grafo proyectado reproduce casi el ranking de votos, porque el peso favorece lo popular. Se corrige normalizando con Jaccard.
- **Louvain** busca grupos con más aristas internas de las esperadas por azar (modularidad), sin decirle cuántos hay.
- **Jaccard** mide el parecido de dos conjuntos:

$$J(A,B) = \frac{|A \cap B|}{|A \cup B|}$$

**Cuando no cabe en memoria.** NetworkX necesita traer el grafo a Python. Con millones de nodos, Neo4j Graph Data Science ejecuta los mismos algoritmos dentro de la base de datos: cambia dónde se calcula, no qué se calcula.

## Resultados

| Grafo | Algoritmo | Resultado |
|---|---|---|
| MovieLens, película–película | Louvain | 3 comunidades que no son géneros sino épocas: años medianos 1988, 1994 y 2004 |
| MovieLens, usuario–película | Jaccard | El vecino más parecido del usuario 1 comparte el 23 % de las películas de ambos |
| Karate Club (34 nodos, 78 aristas) | Louvain | 4 comunidades con modularidad 0,42, casi alineadas con las dos facciones reales del club |
| Cora (2.708 artículos, 5.429 citas) | WCC y SCC | 78 componentes débiles (la mayor reúne el 91,8 %); 2.526 fuertes, casi todas de un solo artículo, porque las citas casi nunca forman ciclos |
| LastFM (1.892 usuarios, 18.022 artistas) | Node Similarity y FastRP + KNN | Densidad del 0,27 %; Jaccard y los *embeddings* coinciden solo en 3 de los 10 vecinos del usuario de ejemplo |

### Lo aprendido en clase

- Los géneros de `movies.csv` vienen pegados (`Adventure|Animation|…`). Si se cargan tal cual, sale un nodo por combinación: hay que separarlos antes, y para eso está `movie_genres.csv`.
- La versión completa de MovieLens (25 millones de valoraciones) no se carga en una sesión: se trabaja con la *small*.
- La segunda parte de la práctica, las rutas sobre calles, se queda corta si solo se ejecuta en Python. Lo ideal es cargar un país entero y ofrecer los algoritmos de caminos como una API sobre un mapa interactivo.
