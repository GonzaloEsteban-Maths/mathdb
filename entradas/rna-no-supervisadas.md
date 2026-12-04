<!-- etiquetas: machine learning, deep learning, redes neuronales, aprendizaje no supervisado, clustering -->

# RNA no supervisadas (SOM)

*Abril 2026 · Docencia Laner · Módulo 2 · [Carpeta en Drive](https://drive.google.com/drive/folders/1MXHXg12xB5NRx3-QfJKciKyDCSPciC8t)*

Redes que aprenden sin etiquetas: del aprendizaje competitivo a los mapas autoorganizados (SOM), que proyectan datos de muchas dimensiones en una rejilla 2D conservando su topología. En un proyecto de marketing, segmentar con DBSCAN sobre el SOM convierte una campaña con pérdidas (ROI **−45 %**) en una rentable (ROI **+67 %**).

## Materiales

| Material | Qué es |
|---|---|
| [Apuntes de clase (13-04-2026)](https://drive.google.com/file/d/13IMdm8nK4X2tCmc1ME93Gvvm49GzZD0P/view) | Pizarra digital (PDF, 14 págs.): aprendizaje competitivo, SOM y funciones de vecindad |
| [RNA_No_Supervisadas.ipynb](#rna-no-supervisadas-notebook) | Notebook de clase: aprendizaje competitivo, K-means, métricas, Gaussian Mixture y SOM con MiniSom |
| [Informe: análisis avanzado de datos para marketing digital](https://drive.google.com/file/d/1gU0TLLiIF_d3YiKnqp2TUjRVX3UJLRxT/view) | Proyecto (PDF, 11 págs.): segmentación de clientes con SOM, K-means y DBSCAN |
| [notebook_segmentacion_marketing.ipynb](#rna-no-supervisadas-marketing) | Notebook del proyecto |
| [LaTeX del informe](https://drive.google.com/file/d/1m4Wu_xJIuoA4G263sjct7FhtcymJn4Lz/view) | Fuente del informe |

## Ideas clave

**Sin etiquetas.** Solo hay *features* $X$ y se buscan estructuras: *clustering*, reducción de dimensionalidad, detección de anomalías y compresión. No hay respuesta correcta, así que la calidad se mide con métricas internas como la inercia o la silueta:

$$s = \frac{b-a}{\max(a,b)}$$

donde $a$ es la distancia media de un punto a los de su grupo y $b$ la distancia media a los del grupo más cercano.

**Aprendizaje competitivo.** Cada neurona tiene un vector de pesos $\vec w_j$ del mismo tamaño que una observación. Entra una observación $\vec x_i$, gana la neurona más cercana (la **BMU**, *Best Matching Unit*: *winner takes all*) y solo ella se acerca al dato:

$$\vec w(t+1) = \vec w(t) + \eta(t)\,\big(\vec x_i - \vec w(t)\big)$$

con $\eta(t)$ decreciente. Al final, las neuronas se colocan en los centros de los grupos: es muy parecido a K-means, que minimiza la misma función de distorsión.

**Mapas autoorganizados (SOM).** Las neuronas viven además en una rejilla con su propia topología. Cuando gana la BMU, se actualizan también sus **vecinos topológicos**, con un peso $h_{j}(t)$ que decrece con la distancia en la rejilla. Así, neuronas vecinas en el mapa acaban representando datos parecidos en el espacio real.

![Algoritmo del SOM: a la izquierda, el espacio real con los datos y las neuronas iniciales unidas al azar; a la derecha, la rejilla topológica de neuronas](entradas/rna-no-supervisadas/algoritmo-som.jpg)

*El SOM sin entrenar: las neuronas (rojo) están dispersas en el espacio real, pero ordenadas en la rejilla topológica. De los apuntes de clase.*

**Vecindad.** Los vecinos son las neuronas dentro de un radio $r$ en la rejilla, y su forma depende de la topología (lineal, rectangular, hexagonal). Con $r = 0$ se recupera el aprendizaje competitivo.

![Vecindades de radio 1 en una rejilla lineal, una rectangular y una hexagonal, con la BMU en rojo](entradas/rna-no-supervisadas/vecindad.png)

*De los apuntes de clase.*

Dos funciones de vecindad habituales, con $\eta(t) = \frac{C}{C+t}$ y $\sigma(t) = \sigma_0\, e^{-t/T}$:

- **Bubble**: $h_j(t) = \eta(t)$ para todos los vecinos.
- **Gaussiana**: $h_j(t) = \eta(t)\,\exp\!\Big(-\dfrac{\|\vec w_j - \vec w_{\text{BMU}}\|^2}{2\,\sigma(t)^2}\Big)$.

**Para qué sirve un SOM.** Visualizar datos de muchas dimensiones en 2D (la **U-Matrix** muestra las fronteras entre grupos y los *component planes* cómo se reparte cada variable), agrupar (aplicando K-means o DBSCAN sobre los pesos de las neuronas), detectar anomalías (observaciones lejos de su BMU) y comprimir cada observación a las coordenadas de su neurona. En el notebook, un k-NN entrenado con el preprocesado del SOM llega a un *accuracy* de **0,94** en el dataset Wine.

## Proyecto: segmentación para marketing

Sobre el dataset público [Customer Personality Analysis](https://www.kaggle.com/datasets/imakash3011/customer-personality-analysis) (2240 clientes, 29 variables), el objetivo es segmentar de forma transparente, sin depender de la «caja negra» de Facebook Ads o Google Ads. El SOM incluye la respuesta a cinco campañas anteriores, y las zonas del mapa donde se aceptaron coinciden con las de mayores ingresos y gasto.

![Rejilla del SOM con la U-Matrix de fondo y, en naranja, los clientes que aceptaron cada una de las cinco campañas anteriores](entradas/rna-no-supervisadas/marketing/celda14-1.jpg)

*Cada campaña se concentra en una región del mapa. Del notebook del proyecto.*

Se comparan K-means y DBSCAN aplicados sobre los pesos del SOM (-SOM) o sobre las observaciones (-OBS), y se simula una campaña: contactar cuesta 3 € y cada aceptación da 11 €.

| Modelo | Contactados | Conversión | Beneficio | ROI |
|---|---|---|---|---|
| Contactar a todos | 2240 (100 %) | 14,9 % | −3046 € | −45,3 % |
| KM-SOM | 878 (39 %) | 23,9 % | −324 € | −12,3 % |
| KM-OBS | 967 (43 %) | 21,9 % | −569 € | −19,6 % |
| DB-SOM | 259 (12 %) | 45,6 % | +521 € | **+67,1 %** |
| DB-OBS | 494 (22 %) | 38,3 % | **+597 €** | +40,3 % |

![DBSCAN sobre los pesos del SOM: proyección PCA y rejilla del SOM con seis clusters y el ruido](entradas/rna-no-supervisadas/marketing/celda19-3.jpg)

*DB-SOM: pequeños grupos densos en el centro del mapa. Del notebook del proyecto.*

### Lo aprendido

- **K-means diluye.** Con dos grupos grandes mezcla perfiles distintos y la conversión (22-24 %) no cubre el coste del contacto.
- **DBSCAN encuentra microsegmentos** con conversiones del 40 % al 85 %, y hasta su «ruido» convierte por encima de la media.
- **DB-SOM maximiza el ROI** (contactando al 11,6 % de la base se captura un 35 % de los que aceptan); **DB-OBS, el beneficio absoluto.** La elección depende del presupuesto.
- **El SOM sirve en ambos casos**: como espacio previo al *clustering* o como mapa para comprobar que una segmentación es coherente.
