<!-- etiquetas: bases de datos, SQL, modelado de datos -->

# SQL y formas normales

*Septiembre–noviembre 2026 · Docencia Ironhack y Laner · Bases de datos · [Carpeta de SQL](https://drive.google.com/drive/folders/1ZihJxyOhm-q8X1hx-8_HyIQdaE8B4c7g) · [Carpeta de formas normales](https://drive.google.com/drive/folders/1p7lbwJVhh0rLMiCizCYFfv6-oVdI6H5h)*

Consultas SQL de `SELECT` a `JOIN` y planes de ejecución sobre la base de datos Chinook, y normalización de una misma base de datos paso a paso desde una tabla con listas en una celda hasta la cuarta forma normal.

## Materiales

| Material | Qué es |
|---|---|
| [Ejercicios de SQL sobre Chinook](https://drive.google.com/file/d/1zeLzPZnpzXJx-_IfkmsmsC5BCrgYTh--/view) | Enunciados (PDF, 6 págs.): 13 niveles, retos y lista de autoevaluación |
| [chinook.db](https://drive.google.com/file/d/1qNRIEgMPCnSMaH2FTyZUlx9UzQt9ufb_/view) | Base de datos SQLite de ejemplo (tienda de música) |
| [Taller de SQL (Laner 26-27)](https://drive.google.com/drive/folders/1q7I-tle1NGWKx643NlkBg0eUN68sJhGG) | La misma práctica en el módulo 15, con [SQLite desde Python](https://drive.google.com/file/d/1wKg4jq69tb-mZDiQBOiqAXGHdTgrAidT/view) |
| [Práctica de normalización](https://drive.google.com/file/d/179aLQ9TeEj7zSdF8DBvyaessY8pG5oGv/view) | Enunciado (PDF, 6 págs.): de 1FN a 4FN sobre una tienda online |
| [normalizacion_inicial.db](https://drive.google.com/file/d/1s07C4t0FD9T0NNzQDJoFFckSUVZdYkYP/view) | Base de datos SQLite de partida, con las tres tablas mal diseñadas |
| [Detalles de la sesión](https://docs.google.com/document/d/12U8yVIb7Vl4Y88bl40nke3SKcGL_4IzNZ_9rUP_mz1A/edit) | Notas (Google Docs): dependencias funcionales, claves y atributos primos |

## SQL

**Orden lógico de una consulta.** No es el orden en que se escribe:

1. `FROM` y `JOIN`: de qué tablas salen las filas.
2. `WHERE`: filtra filas.
3. `GROUP BY`: forma los grupos.
4. `HAVING`: filtra grupos, y por eso puede usar `COUNT`, `SUM`…
5. `SELECT`: calcula las columnas y sus alias.
6. `ORDER BY` y `LIMIT`.

De aquí salen las dudas típicas: un alias de `SELECT` no se puede usar en `WHERE`, pero sí en `ORDER BY`, y `WHERE` no admite funciones de agregación porque todavía no hay grupos.

**La progresión de los ejercicios.** Seleccionar columnas, filtrar (`AND`, `OR`, `BETWEEN`, `LIKE`, `IS NULL`), ordenar y limitar, columnas calculadas, agregaciones, `GROUP BY` y `HAVING`, `JOIN` de dos y de varias tablas y, al final, preguntas de negocio: qué países facturan más, qué clientes gastan más o qué empleado atiende a los mejores clientes.

**Plan de ejecución.** `EXPLAIN QUERY PLAN` delante de una consulta muestra cómo la ejecutará SQLite: `SCAN` recorre la tabla entera, `SEARCH` usa un índice y `USE TEMP B-TREE` indica que necesita una estructura temporal para ordenar o agrupar.

## Formas normales

**Para qué sirven.** Una tabla mal diseñada provoca **anomalías**: de actualización (si Ana cambia de ciudad hay que cambiarla en todas las filas de sus pedidos), de inserción (no se puede dar de alta un producto sin inventar un pedido) y de borrado (al borrar un pedido se pierde el único dato de un cliente).

![Diagrama E-R de la práctica: cliente, pedido, producto, almacén, canal, comercial y proveedor, con la relación ternaria «suministra»](entradas/sql-formas-normales/diagrama-er.png)

*El negocio de la práctica de normalización. Las tres tablas de partida mezclan estas relaciones: «suministra» es ternaria y da el caso de Boyce-Codd; «está en» y «se vende por» son independientes y dan el de la 4FN.*

**Vocabulario mínimo.**

- **Dependencia funcional** X → Y: si dos filas coinciden en X, coinciden en Y. Es una regla de negocio, no algo que se deduzca de los datos que haya en un momento dado.
- **Superclave**: conjunto de atributos que identifica cada fila. **Clave candidata**: superclave mínima. **Clave primaria**: la candidata elegida.
- **Atributo primo**: el que pertenece a *alguna* clave candidata, no solo a la primaria. Hay que mirarlas todas.
- Añadir un `id` autoincremental no normaliza nada: las dependencias entre los demás atributos siguen ahí.

**Normalizar, paso a paso.** Con los datos de la práctica, de la tabla con listas en una celda a cuatro tablas en 3FN:

![Normalización de REGISTRO_PEDIDOS: la tabla de partida tiene una lista de productos en una celda; en 1FN se convierte en líneas de pedido con clave pedido más producto, donde el nombre y el precio dependen solo del producto y el nombre y la ciudad dependen del cliente; en 3FN queda en CLIENTES, PEDIDOS, DETALLE_PEDIDO y PRODUCTOS unidas por claves foráneas](entradas/sql-formas-normales/normalizacion.svg)

**De 1FN a 4FN.**

| Forma | Qué exige | En la práctica |
|---|---|---|
| 1FN | Valores atómicos, sin listas en una celda | La celda `productos` se convierte en 7 líneas de pedido con clave (pedido, producto) |
| 2FN | Ningún atributo no primo depende de *parte* de una clave | Se separan `PEDIDOS`, `PRODUCTOS` y `DETALLE_PEDIDO`; la cantidad depende del par |
| 3FN | Ninguna dependencia transitiva hacia atributos no primos | Pedido → cliente → ciudad: el cliente sale a su propia tabla |
| FNBC | Todo determinante es superclave | Comercial → proveedor rompe `SUMINISTROS` |
| 4FN | Ninguna dependencia multivaluada no trivial | Almacenes y canales de un producto se separan |

**El caso que engaña: Boyce-Codd.** En `SUMINISTROS(producto, proveedor, comercial)` cada comercial trabaja para un único proveedor y cada par producto-proveedor tiene un único comercial. Las claves candidatas son (producto, proveedor) y (producto, comercial), así que los tres atributos son primos y la tabla **cumple 3FN**. Pero comercial → proveedor tiene un determinante que no es superclave, así que no cumple FNBC. Se descompone en (comercial, proveedor) y (producto, comercial): el `JOIN` recupera las cinco filas sin pérdida, aunque la regla «un comercial por par producto-proveedor» ya no la garantizan las claves y necesita un control aparte.

**Cuarta forma normal.** En `DISTRIBUCION_PRODUCTOS(producto, almacén, canal)`, almacenes y canales de un producto son independientes: producto ↠ almacén y producto ↠ canal. La tabla cumple FNBC pero repite información: un producto con 3 almacenes y 4 canales ocupa 12 filas, y separada en (producto, almacén) y (producto, canal) solo 3 + 4 = 7. La descomposición solo vale si de verdad son independientes; si cada almacén atendiera solo ciertos canales, el `JOIN` inventaría combinaciones.

### Lo aprendido

- **Las anomalías motivan la teoría.** Las formas normales parecen abstractas hasta que se ve una anomalía concreta en los datos del propio ejercicio.
- **Normalizar no es descomponer todo.** Solo se interviene donde hay un incumplimiento; las tablas que ya cumplen la forma normal se conservan.
- **Sin pérdida no es lo mismo que preservar dependencias.** La descomposición a FNBC reconstruye los datos, pero una regla de negocio deja de estar protegida por las claves.
