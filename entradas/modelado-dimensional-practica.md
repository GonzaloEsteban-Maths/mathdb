<!-- notebook -->
# Notebook: practica_kimball_enunciado

*Notebook convertido a página · [Abrir en Colab](https://colab.research.google.com/drive/1989ZTCVdYVA58V4cInW-FzwaSBLsomKf)*

## Práctica guiada: modelado dimensional con Kimball

En esta práctica vas a construir dos modelos dimensionales a partir de **datos reales y sucios**, aplicando una a una las técnicas de Kimball. Cada técnica aparece justo cuando el dato te obliga a usarla.

**Datasets** (en la carpeta `datos/`):

- **Parte A – Online Retail II** (`datos/online_retail_II.csv`): todas las transacciones de un minorista online británico entre diciembre de 2009 y diciembre de 2011. Una sola tabla plana con más de un millón de filas.
- **Parte B – Olist** (`datos/olist/`): pedidos de un e‑commerce brasileño (2016‑2018), repartidos en 9 ficheros CSV.

**Herramientas:** Python + DuckDB (`pip install duckdb pandas`). Todo el modelado se hace en SQL dentro del notebook, sobre el fichero de base de datos `kimball.duckdb`.

**Cómo trabajar**

1. Cada apartado corresponde a **una técnica de Kimball**. Lee el enunciado, resuélvelo en una celda de código debajo y anota tu decisión en la **ficha de decisiones** del final.
2. Los apartados marcados como **PUNTO DE CONTROL** se validan con el profesor antes de seguir.
3. Las preguntas marcadas con **Pregunta** se responden por escrito en la ficha, no con código.
4. Convenciones: tablas de dimensiones `dim_*`, tablas de hechos `fact_*`, staging `stg_*`. Las claves subrogadas terminan en `_key`. La clave `-1` es siempre el miembro *desconocido*.

## Parte A — Online Retail II

### Paso 0. Preparación

#### 0.1 Conexión
Crea una conexión a DuckDB sobre el fichero `kimball.duckdb` y define las rutas a los datos. Te será útil una función auxiliar que ejecute SQL y devuelva un DataFrame.

#### 0.2 Carga en staging
Carga el CSV completo en una tabla `stg_or2` **sin limpiar nada**: el staging es una copia fiel del origen. Solo se permite:

- renombrar columnas a minúsculas y sin espacios (`invoice`, `stock_code`, `description`, `quantity`, `invoice_ts`, `price`, `customer_id`, `country`),
- asignar tipos correctos,
- añadir un número de fila de origen (`fila_origen`) para poder rastrear cada registro.

*Pista:* lee todo como texto (`all_varchar=true`) y convierte tú los tipos. `Customer ID` viene como `13085.0`.

#### 0.3 Exploración: encuentra las trampas
Antes de diseñar nada, cuantifica los problemas del dataset. Escribe una consulta que devuelva, como mínimo:

- número de filas y de facturas,
- filas sin cliente,
- facturas de cancelación (empiezan por `C`),
- filas con cantidad negativa y con precio ≤ 0,
- `StockCode` que no son un código de producto de 5 dígitos,
- filas duplicadas exactas.

Guarda estas cifras: las usarás para justificar decisiones más adelante.

### Paso 1. Proceso de negocio

#### 1.1 Separar procesos de negocio
Kimball modela **procesos de negocio**, no departamentos ni tablas de origen. En este dataset conviven ventas, cancelaciones/devoluciones, gastos de envío y ajustes contables.

1. Cuenta cuántas filas e importe corresponden a cada tipo de línea.
2. **Pregunta:** ¿modelas ventas y cancelaciones como **un único proceso** (una tabla de hechos) o como **dos** (ventas y devoluciones)? Justifícalo pensando en si comparten grano y dimensiones.

**PUNTO DE CONTROL**

### Paso 2. El grano

#### 2.1 Grano atómico
Declara el grano de la tabla de hechos en una frase del tipo *"una fila por…"*.

1. Comprueba si la combinación `(invoice, stock_code)` es única. ¿Qué significa que no lo sea?
2. Evalúa estas tres opciones de grano frente a las preguntas de negocio de abajo: **una fila por factura**, **una fila por línea de factura** y **una fila por cliente y día**.
   - ¿Qué productos se venden más por la tarde?
   - ¿Cuántas unidades de un producto se cancelan cada mes?
   - ¿Cuál es el ticket medio por país?
3. ¿Qué haces con los duplicados exactos que encontraste en 0.3?

**PUNTO DE CONTROL** — no sigas hasta validar el grano.

#### 2.2 Tabla de hechos transaccional
**Pregunta:** ¿por qué la tabla `fact_ventas` es de tipo **transaccional**? ¿Qué característica tienen sus filas una vez insertadas?

#### 2.3 Snapshot periódico (diseño)
Dirección quiere un informe mensual por producto: unidades netas, importe neto, importe cancelado, número de clientes distintos y **acumulado del año**.

**Pregunta:** ¿por qué esto encaja mejor como **snapshot periódico** que como consulta sobre la transaccional? Declara su grano. ¿Qué clave de producto usarías: la subrogada de la versión o el código de origen? (Lo implementarás en el paso 6).

### Paso 3. Dimensiones

#### 3.1 Dimensión fecha
Crea `dim_fecha` **generándola**, no a partir de los datos: una fila por día de 2009 a 2018 (la reutilizarás en la parte B).

- Clave `fecha_key` entera con formato `AAAAMMDD`.
- Atributos en castellano: año, trimestre, mes, nombre del mes, `mes_key` (`AAAAMM`), día, día de la semana, fin de semana.
- Dos filas especiales: `-1` *Desconocida* y `-2` *Pendiente* (esta la necesitarás en la parte B).

**Pregunta:** ¿por qué la fecha va en una dimensión y no basta con la columna `invoice_ts` en la tabla de hechos?

#### 3.2 Dimensión hora del día
**Pregunta:** ¿meterías la hora dentro de `dim_fecha` (una fila por minuto) o en una dimensión aparte? Calcula cuántas filas tendría cada opción.

Crea `dim_hora` con una fila por minuto del día (`hora_key` = `HHMM`), la hora, el minuto y una franja (*mañana*, *tarde*, *noche*). Incluye la fila `-1`.

#### 3.3 Claves subrogadas
Crea `dim_pais` con una **clave subrogada** (`pais_key`) generada por ti y el nombre del país. Incluye el miembro `-1`.

**Pregunta:** el origen ya trae códigos (`StockCode`, `Customer ID`, nombre del país). Da al menos tres razones para no usarlos como clave del modelo. Revisa los `StockCode` de 0.3 y busca el país `Unspecified`.

#### 3.4 Miembro desconocido
Alrededor de una cuarta parte de las filas no tiene cliente. Crea `dim_cliente` con:

- `cliente_key` subrogada, `cliente_id_origen`, `fecha_primera_compra`, `tipo_cliente`,
- una fila `-1` para el *Cliente desconocido*.

**Pregunta:** ¿qué problemas tendría dejar `NULL` en la clave de cliente de la tabla de hechos? Piensa en `JOIN`, en `GROUP BY` y en lo que ve un usuario de negocio en un informe.

#### 3.5 Dimensión degenerada
**Pregunta:** el número de factura (`invoice`) es importante para el negocio, pero ¿necesita su propia dimensión `dim_factura`?

Escribe una consulta que compruebe qué atributos tiene una factura (fecha, cliente, país) y si alguno de ellos **no** está ya cubierto por otra dimensión.

#### 3.6 Junk dimension
Hay dos indicadores de baja cardinalidad que describen cada línea:

- **tipo de línea**: `PRODUCTO`, `ENVIO` (`POST`, `DOT`, `C2`), `COMISION` (`BANK CHARGES`, `AMAZONFEE`), `AJUSTE` (`M`, `D`, `S`, `B`, `ADJUST`, `ADJUST2`, `CRUK`) y `OTRO`;
- **es cancelación** (sí/no).

1. Crea una función (macro) `clasificar_linea(stock_code)` que devuelva el tipo.
2. Crea `dim_tipo_transaccion` con **todas las combinaciones posibles** de ambos indicadores.

**Pregunta:** ¿por qué agruparlos en una junk dimension en vez de crear dos dimensiones de dos y cinco filas, o dejarlos como columnas en los hechos?

#### 3.7 SCD tipo 1
Algunos clientes aparecen en facturas de **países distintos**. Marketing solo quiere conocer el **país actual** de cada cliente y no le interesa el historial.

Añade a `dim_cliente` la columna `pais_actual` y rellénala con el país de la **última** compra, **sobrescribiendo** el valor (`UPDATE`). Para el desconocido, `Desconocido`.

**Pregunta:** ¿qué pasa con los informes del año pasado cuando un cliente cambia de país en una dimensión tipo 1?

#### 3.8 SCD tipo 2
Un mismo `StockCode` aparece con **descripciones distintas** a lo largo del tiempo. El equipo de producto quiere analizar las ventas **con la descripción vigente en cada momento**.

Construye `dim_producto` como SCD tipo 2:

1. Normaliza la descripción (mayúsculas, sin espacios dobles ni en los extremos): las diferencias de formato **no** son cambios.
2. Usa solo líneas de venta reales (`quantity > 0`, `price > 0`, descripción no nula) para detectar versiones.
3. Cada vez que cambia la descripción de un producto se abre una versión nueva.
4. Columnas: `producto_key`, `producto_id_origen`, `version`, `descripcion`, `tipo_linea`, `valido_desde`, `valido_hasta`, `es_actual`.
5. La primera versión de cada producto debe ser válida desde `1900-01-01` y la última hasta `9999-12-31` (piensa por qué en el paso 5.3).

*Pista:* `lag()` para detectar el cambio, suma acumulada para numerar versiones, `lead()` para la fecha de fin.

**PUNTO DE CONTROL**

#### 3.9 SCD tipo 0 y tipo 3
1. **Tipo 0** (el valor nunca cambia): ¿qué atributo de `dim_cliente` es tipo 0 por naturaleza?
2. **Tipo 3** (valor actual + valor anterior en columnas): marketing quiere comparar el país actual con el **país anterior** de cada cliente. Añade `pais_anterior` a `dim_cliente`.

**Pregunta:** ¿cuándo elegirías tipo 3 en lugar de tipo 2?

### Paso 4. Hechos

#### 4.1 Aditividad
Clasifica cada medida candidata como **aditiva**, **semiaditiva**, **no aditiva** o **no es un hecho** (dimensión degenerada o atributo):

`cantidad`, `precio_unitario`, `importe`, `num_factura`, `clientes_distintos`, `importe_acumulado_anio`.

Demuéstralo con una consulta: compara el precio medio calculado como `avg(price)` con el precio medio ponderado `sum(importe) / sum(cantidad)` para algunos productos. ¿Por qué no coinciden?

#### 4.2 Hechos derivados
`importe = cantidad × precio_unitario`. **Pregunta:** ¿lo guardas en la tabla de hechos o lo calculas en cada consulta? Argumenta pensando en quién consulta el modelo y en el riesgo de errores. Comprueba que el cálculo no pierde precisión con los tipos que elegiste.

#### 4.3 Signo de los hechos
1. Comprueba que **todas** las líneas de cancelación tienen cantidad negativa.
2. ¿Hay líneas con cantidad negativa que **no** sean cancelaciones? ¿Qué son?
3. **Pregunta:** si las cancelaciones se guardan con cantidad negativa, ¿qué obtienes al hacer `sum(importe)`? ¿Cómo calcularías el importe **bruto** vendido?

### Paso 5. Implementación (ETL)

#### 5.1 Dimensión de auditoría
Crea `dim_auditoria` para saber **de qué carga viene cada fila** de hechos: `auditoria_key`, `fecha_carga`, `fuente`, `filas_origen`, `version_etl`. Cada ejecución del ETL inserta una fila nueva (la tabla **no** se borra al relanzar).

#### 5.2 Pipeline de claves subrogadas
Construye `fact_ventas` sustituyendo cada código de origen por la clave subrogada correspondiente:

| Columna | Origen |
|---|---|
| `fecha_key`, `hora_key` | de `invoice_ts` |
| `producto_key` | **versión de `dim_producto` vigente en la fecha de la línea** |
| `cliente_key`, `pais_key` | `dim_cliente`, `dim_pais` |
| `tipo_transaccion_key` | `dim_tipo_transaccion` usando la macro y el prefijo `C` |
| `auditoria_key` | última carga |
| `num_factura` | dimensión degenerada |
| `cantidad`, `precio_unitario`, `importe` | medidas |

Toda clave que no se encuentre se convierte en `-1`. **Ninguna** clave puede quedar a `NULL`.

**PUNTO DE CONTROL**

#### 5.3 Hechos que llegan tarde
Una cancelación puede llegar meses después de la venta, cuando el producto ya tiene otra descripción.

1. ¿A qué versión del producto se asigna una cancelación en tu pipeline?
2. ¿Qué habría pasado con una cancelación anterior a la primera venta registrada de ese producto si la primera versión empezara en su fecha real en vez de en `1900-01-01`?
3. Cuenta cuántas líneas de `fact_ventas` quedaron con `producto_key = -1` y explica por qué.

### Paso 6. Validación y consumo

#### 6.1 Dimensión reducida (shrunken)
Para el snapshot mensual necesitas una dimensión a nivel de mes. Crea `dim_mes` **a partir de `dim_fecha`** (no la generes de nuevo) con `mes_key`, `anio`, `trimestre`, `mes`, `nombre_mes`.

**Pregunta:** ¿por qué derivarla de `dim_fecha` en lugar de crearla por separado?

#### 6.2 Snapshot periódico / tabla agregada
Implementa `fact_ventas_mes` con el diseño de 2.3 (solo líneas de tipo `PRODUCTO`): `mes_key`, `producto_id_origen`, `unidades_netas`, `importe_neto`, `importe_cancelado`, `clientes_distintos`, `facturas`, `importe_acumulado_anio`.

Después compara el tiempo de la misma consulta (importe neto por mes) sobre `fact_ventas` y sobre `fact_ventas_mes`.

#### 6.3 Validación del modelo
Un modelo no está terminado hasta que **cuadra con el origen** y **responde a las preguntas de negocio**.

**Conciliación** (deben salir diferencias 0):
- nº de filas de `fact_ventas` = nº de filas de `stg_or2`,
- `sum(importe)` de `fact_ventas` = `sum(quantity * price)` de `stg_or2`,
- `sum(importe_neto)` de `fact_ventas_mes` = importe de las líneas `PRODUCTO` de `fact_ventas`.

**Preguntas de negocio** (respóndelas solo con tablas del modelo, nunca con `stg_or2`):
1. Los 10 productos con más importe neto en 2010 (con su descripción **actual**).
2. Importe neto por país y trimestre de 2011.
3. Porcentaje de importe cancelado por mes.
4. ¿Qué porcentaje del importe procede de clientes desconocidos?
5. ¿En qué franja horaria se vende más los fines de semana?

## Parte B — Olist (reto avanzado)

Online Retail II tenía **un solo proceso** y **una sola tabla**. Olist tiene varios procesos que comparten dimensiones, granos que chocan entre sí y un ciclo de vida del pedido con varias fechas. Aquí aparecen las técnicas que OR2 no puede enseñar.

#### Esquema de origen

*(Imagen del notebook original: [verla en Colab](https://colab.research.google.com/drive/1989ZTCVdYVA58V4cInW-FzwaSBLsomKf).)*

Las cardinalidades del diagrama están comprobadas sobre los CSV. Fíjate especialmente en las relaciones en **rojo** (la geolocalización no tiene una fila por código postal) y en las notas entre paréntesis: cada una es una trampa que te encontrarás en algún apartado.

### Paso 0. Carga en staging
Carga cada CSV de `datos/olist/` en una tabla `stg_olist_<nombre>`: `clientes`, `geolocalizacion`, `items`, `pagos`, `resenas`, `pedidos`, `productos`, `vendedores`, `categorias`.

*Cuidado:* los códigos postales brasileños pueden empezar por cero. ¿Qué le pasa a `01310` si el lector de CSV lo interpreta como número?

### Paso 1. Matriz bus
Construye la **matriz bus** de Olist: procesos de negocio en las filas (ventas, pagos, entregas, reseñas) y dimensiones en las columnas (fecha, cliente, producto, vendedor, geografía, tipo de pago). Marca qué dimensión usa cada proceso.

**Pregunta:** ¿qué dimensiones deben ser **conformadas**? ¿Qué proceso implementarías primero y por qué?

### Paso 2. Grano

#### 2.1 Patrón cabecera/línea
Los pagos están **por pedido** (con varias filas si se paga con varios métodos o vales), y los ítems **por línea de pedido**.

1. ¿Cuántos pedidos tienen más de una fila de pago?
2. ¿Coincide la suma de pagos de un pedido con la suma de `price + freight_value` de sus líneas?
3. **Pregunta:** ¿qué ocurre si haces `JOIN` entre ítems y pagos por `order_id` y sumas `payment_value`?

#### 2.2 Snapshot acumulativo (diseño)
Cada pedido pasa por hitos: compra, aprobación, entrega al transportista, entrega al cliente, y tiene una fecha estimada de entrega.

**Pregunta:** declara el grano de `fact_pedido_entrega`. ¿En qué se diferencia de una tabla transaccional en cuanto a **actualizaciones**? ¿Qué medidas de duración (lags) incluirías?

#### 2.3 Tabla de hechos sin hechos
**Pregunta:** el responsable comercial pregunta: *"¿qué vendedores tienen productos de una categoría que nunca se han vendido en un estado concreto?"*. ¿Puedes responderlo con una tabla de ventas? ¿Qué tabla necesitarías y qué tendría cada fila? ¿Tiene Olist los datos para construirla?

### Paso 3. Dimensiones

#### 3.1 Clave natural frente a clave subrogada
1. Compara el número de `customer_id`, `customer_unique_id` y pedidos. ¿Qué identifica realmente a un cliente?
2. Crea `dim_cliente_olist` con una fila por cliente **real**, con su código postal, ciudad y estado **de la última compra** (SCD1).
3. Crea una tabla de mapeo `map_cliente_olist (customer_id → cliente_key)` para el ETL de hechos.

#### 3.2 Outrigger: dimensión geografía
La tabla de geolocalización tiene **muchas filas por código postal** (coordenadas ligeramente distintas).

1. Crea `dim_geografia` con una fila por prefijo postal: ciudad, estado, latitud y longitud medias. Incluye también los códigos que aparecen en clientes y vendedores aunque no tengan coordenadas.
2. Añade `geografia_key` a `dim_cliente_olist` y crea `dim_vendedor` con su propia `geografia_key`.

**Pregunta:** `dim_geografia` colgando de cliente y vendedor es un **outrigger**. ¿Qué ventajas e inconvenientes tiene frente a copiar ciudad y estado dentro de cada dimensión?

#### 3.3 Desnormalizar jerarquías
La categoría del producto está en portugués y su traducción en otra tabla. Algunas categorías **no tienen traducción** y algunos productos **no tienen categoría**.

Crea `dim_producto_olist` con la categoría ya traducida dentro de la propia dimensión (sin snowflake). Para los huecos: la categoría original si no hay traducción, y `sin_categoria` si no hay ninguna.

#### 3.4 Dimensiones de rol (role-playing)
El snapshot acumulativo tendrá **cinco** fechas. No crees cinco dimensiones fecha: crea cinco **vistas** sobre `dim_fecha` con columnas renombradas (`dim_fecha_compra`, `dim_fecha_aprobacion`, `dim_fecha_envio`, `dim_fecha_entrega`, `dim_fecha_estimada`).

**Pregunta:** ¿por qué hace falta renombrar las columnas en cada vista?

### Paso 4. Hechos

#### 4.1 Asignar hechos de cabecera a las líneas
Crea `fact_lineas_pedido` con grano **una fila por línea de pedido**:

- claves: `fecha_compra_key`, `producto_key`, `cliente_key`, `vendedor_key`, `geo_cliente_key`, `geo_vendedor_key` (la geografía hace dos roles),
- degeneradas: `num_pedido`, `num_linea`,
- medidas: `precio`, `flete`, `importe_total` (`precio + flete`) y `pago_asignado`: el total pagado en el pedido **repartido proporcionalmente** al `importe_total` de cada línea.

Comprueba que la suma de `pago_asignado` coincide con la suma de pagos de los pedidos que tienen líneas.

**PUNTO DE CONTROL**

#### 4.2 Snapshot acumulativo y nulos en hechos
Implementa `fact_pedido_entrega` con el diseño de 2.2:

- las cinco claves de fecha de rol; si el hito **aún no ha ocurrido**, la clave es `-2` (*Pendiente*), nunca `NULL`,
- `cliente_key`, `estado_pedido`, `num_pedido` (degenerada), `num_lineas`, `importe_total`,
- lags en días: `dias_hasta_aprobacion`, `dias_hasta_envio`, `dias_hasta_entrega`, `dias_retraso` (entrega real − estimada).

**Pregunta:** en las **claves** usas `-2` en lugar de `NULL`, pero en los **lags** de un pedido no entregado ¿pondrías `0` o `NULL`? Compruébalo calculando el plazo medio de entrega de las dos formas.

#### 4.3 Hechos conformados
`importe_total` aparece en `fact_lineas_pedido` y en `fact_pedido_entrega`. Para poder compararlos **deben significar exactamente lo mismo**.

1. Escribe la definición de negocio de `importe_total` (¿incluye flete?, ¿impuestos?, ¿moneda?).
2. Comprueba que la suma de ambas tablas coincide.
3. **Pregunta:** ¿por qué `pago_asignado` **no** debe llamarse `importe_total` aunque se parezca?

### Paso 5. ETL

#### 5.1 Dimensión puente (bridge)
Un pedido puede pagarse con **varios métodos** (tarjeta + vale). Marketing quiere el importe vendido **por método de pago**.

1. Crea `dim_tipo_pago`.
2. Crea `bridge_pago` con una fila por pedido y método: `grupo_pago_key`, `tipo_pago_key` y `peso` (fracción del pago del pedido hecha con ese método). Los pesos de cada grupo deben sumar 1.
3. Añade `grupo_pago_key` a `fact_lineas_pedido`.
4. Calcula el importe total por método de pago **ponderado** y compáralo con el **no ponderado**. ¿Qué pasa con la suma total en cada caso?

### Paso 6. Consumo

#### 6.1 Drill-across
Dirección quiere un único informe mensual con: **importe vendido** (de `fact_lineas_pedido`) y **% de pedidos entregados con retraso** (de `fact_pedido_entrega`).

Nunca hagas `JOIN` directo entre dos tablas de hechos. Agrega cada una por separado a la dimensión conformada (`mes_key`) y combina los resultados.

**Pregunta:** ¿qué ocurre si haces `JOIN` de las dos tablas de hechos por `num_pedido` y sumas el importe?

#### 6.2 Validación
Comprueba, con diferencias 0:
- nº de filas de `fact_lineas_pedido` = nº de filas de `stg_olist_items`,
- nº de filas de `fact_pedido_entrega` = nº de pedidos,
- ninguna clave de dimensión a `NULL` en ninguna tabla de hechos,
- los pesos de cada grupo de `bridge_pago` suman 1.

## Ficha de decisiones

Rellena una fila por cada decisión. Máximo tres líneas en la justificación.

| Apartado | Qué había que decidir | Alternativas | Decisión | Por qué |
|---|---|---|---|---|
| A1.1 | ¿Uno o dos procesos? | | | |
| A2.1 | Grano de `fact_ventas` | | | |
| A2.1 | Duplicados exactos | | | |
| A3.2 | Hora dentro o fuera de `dim_fecha` | | | |
| A3.4 | Clientes sin identificar | | | |
| A3.5 | Número de factura | | | |
| A3.7 | País del cliente | | | |
| A3.8 | Descripción del producto | | | |
| A4.2 | ¿Guardar el importe? | | | |
| A5.3 | Productos con clave `-1` | | | |
| B2.1 | Pagos frente a líneas | | | |
| B3.1 | Clave del cliente | | | |
| B3.2 | Geografía: outrigger o aplanada | | | |
| B4.2 | Hitos pendientes: claves y lags | | | |
| B5.1 | Análisis por método de pago | | | |
