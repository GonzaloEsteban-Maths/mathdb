<!-- etiquetas: bases de datos, modelado de datos, data warehouse -->

# Modelado dimensional (Kimball)

*Septiembre 2026 · Docencia Ironhack y Laner · Sistemas de apoyo a la decisión · [Carpeta en Drive](https://drive.google.com/drive/folders/1vYuMD78rQKi7VY9h8eQQDtxu2KsS9UUj)*

Cómo diseñar un *data warehouse* con la metodología de Kimball: proceso de negocio, grano, dimensiones y hechos. El caso central es el del sector asegurador (capítulo 16 de *The Data Warehouse Toolkit*): tres procesos de negocio que acaban en **cinco tablas de hechos** que comparten dimensiones.

## Materiales

| Material | Qué es |
|---|---|
| [Modelado dimensional: el caso del sector asegurador](https://drive.google.com/file/d/1WU0VZHOE57Qn8UvnOJKhQ0OQmNbinbBT/view) | Presentación (PowerPoint, 32 diapositivas): decisiones de diseño una a una |
| [Diagrama del modelo de seguros](https://drive.google.com/file/d/1b34XWAPItD9ZfifLyumTfYFQ0-cugPnV/view) | Diagrama completo a alta resolución (PNG) |
| [practica_kimball_enunciado.ipynb](#modelado-dimensional-practica) | Práctica guiada con DuckDB: Online Retail II y Olist, con sus [datos](https://drive.google.com/drive/folders/1q5CHmndgEA992ZXfmtNU5tXOpSmDxym3) |
| [Prácticas por sector](https://drive.google.com/drive/folders/1E91zdLo6vmJnA9F87JJBLMJp_GqKYz5v) | Seis enunciados en PDF con su Excel de partida: [salud](https://drive.google.com/file/d/16CI_oQmQZ_f4KgklgmVwOfhswYfCA4SC/view), CRM, educación, finanzas, telecomunicaciones y transporte |
| [Proyecto de seguros (Laner 25-26)](https://drive.google.com/drive/folders/15LcQp0A7eXtFsz9VaxYsxLlWJNPG9q99) | Versión anterior del caso, con documentación y tablas |
| [*The Data Warehouse Toolkit*](https://drive.google.com/file/d/1pOrsmnakdhDfMVGtJhVqxlMxgQdHXFfO/view) | Libro de referencia: Kimball y Ross, 3.ª ed. (2013) |

## Ideas clave

**Cuatro pasos, en este orden.** Elegir el **proceso de negocio** (no el departamento ni la tabla de origen), **declarar el grano** («una fila por…»), identificar las **dimensiones** y, por último, los **hechos**. El grano va primero porque fija qué se puede medir y qué dimensiones tienen sentido.

**El modelo en estrella.** El resultado es una tabla de hechos en el centro, con las claves de cada dimensión y las medidas, rodeada de tablas de dimensiones desnormalizadas que la describen. Cada dimensión se une al hecho con una relación 1 : 0..N.

[![Modelo en estrella: FACT_POLICY_TRANSACTION en el centro, con sus claves foráneas, dos dimensiones degeneradas y dos medidas, rodeada de ocho dimensiones: fecha, tomador, empleado, cobertura, bien cubierto, tipo de transacción, auditoría y perfil del tomador](entradas/modelado-dimensional/estrella-polizas.png)](entradas/modelado-dimensional/estrella-polizas.png)

*La estrella de transacciones de póliza (Kimball, cap. 16). `DIM_DATE` entra con dos roles: fecha de transacción y fecha efectiva. PK: clave primaria; FK: clave foránea; DD: dimensión degenerada. De la presentación del caso de seguros.*

**Tres tipos de tabla de hechos.**

| Tipo | Una fila por… | Se actualiza | Ejemplo |
|---|---|---|---|
| Transaccional | Evento | Nunca: solo se inserta | Cada alta, endoso o cancelación de una póliza |
| Instantánea periódica | Periodo × entidad | Nunca: se añade un bloque al cierre | Prima en vigor por póliza y mes |
| Instantánea acumulativa | Entidad con ciclo de vida | Sí, en cada hito | Una póliza con sus fechas de cotización, suscripción, vigor… |

Se complementan: la transaccional da el detalle y el porqué; la instantánea, el saldo y la tendencia. Hay además tablas de **hechos sin hechos**, que registran que algo existe o pasó (qué conductor tenía asignada qué póliza y cuándo).

**Hechos y atributos.** Si se suma o se promedia, es una medida; si se usa para filtrar o agrupar, es un atributo de dimensión. Las medidas pueden ser **aditivas** (importe), **semiaditivas** (un saldo, que no se suma en el tiempo) o **no aditivas** (un precio unitario, un porcentaje).

**Dimensiones: el catálogo de técnicas.**

- **Clave subrogada.** Entera, generada por el *data warehouse*, nunca el código de origen. La clave `-1` es el miembro *desconocido*: ninguna clave de un hecho queda a `NULL`.
- **Dimensiones lentamente cambiantes (SCD).** Tipo 1 sobrescribe (corrige errores, reescribe la historia); tipo 2 cierra la fila y abre otra con clave nueva (conserva la historia); tipo 3 guarda valor actual y anterior en columnas. La pregunta que decide: ¿el valor anterior era un error o era cierto en su momento?
- **Minidimensión.** Los atributos volátiles (bandas de edad, ingresos, riesgo) salen a su propia tabla para no multiplicar filas en la dimensión principal por SCD tipo 2.
- **Degenerada.** Un número de factura o de póliza vive en el hecho, sin tabla propia, porque no tiene atributos.
- ***Junk*.** Varios indicadores de baja cardinalidad (fraude, litigio, severidad) en una sola tabla, con las combinaciones que aparecen en los datos.
- **De rol (*role-playing*).** Una sola `dim_fecha` física, expuesta con vistas para cada papel: fecha de transacción, fecha efectiva…
- **Puente (*bridge*).** Resuelve un muchos a muchos (varios sectores por tomador, varios conductores por póliza) con un factor de ponderación que suma 1, para no contar dos veces.
- **Auditoría.** Una clave más hacia los metadatos de la carga ETL que escribió cada fila.

**Dimensiones conformadas y matriz bus.** Las dimensiones que comparten varias estrellas tienen que ser literalmente las mismas: mismas claves, filas y etiquetas. Solo así se puede hacer *drill-across*, por ejemplo comparar primas cobradas con siniestros pagados por cobertura. La **matriz bus** (procesos en filas, dimensiones en columnas) es el contrato de integración del almacén. Lo mismo vale para los hechos: si dos medidas se llaman igual, tienen que significar lo mismo.

## Caso: el sector asegurador

Tres procesos de la cadena de valor (emitir pólizas, cobrar primas y gestionar siniestros) se convierten en cinco tablas de hechos al pasar de la matriz de planificación a la de implementación:

| Tabla de hechos | Tipo | Grano | Métricas |
|---|---|---|---|
| `FACT_POLICY_TRANSACTION` | Transaccional | Una transacción de póliza | Importe · valor tasado |
| `FACT_POLICY_WORKFLOW` | Acumulativa | Una póliza, actualizada en cada hito | Días entre hitos |
| `FACT_PREMIUM_SNAPSHOT` | Periódica | Mes × póliza × bien × cobertura | Prima suscrita · prima devengada |
| `FACT_CLAIM_TRANSACTION` | Transaccional | Una transacción o tarea del siniestro | Importe · reserva · pagado · recuperado |
| `FACT_CLAIM_PERIODIC` | Periódica | Mes × siniestro | Reclamado · pagado · reserva |

[![Diagrama del modelo dimensional de seguros: dimensiones conformadas, dimensiones de contexto, tablas de hechos, hecho consolidado, subtipos y puentes](entradas/modelado-dimensional/diagrama-seguros.jpg)](entradas/modelado-dimensional/diagrama-seguros.jpg)

*Pulsa el diagrama para verlo a tamaño completo. Arriba, las dimensiones conformadas; en medio, las propias de cada proceso; abajo, las tablas de hechos, el hecho consolidado de primas y siniestros, los subtipos del ramo de auto y las tablas puente. En ámbar, extensiones propuestas.*

### Lo aprendido

- **Una dimensión solo entra si tiene un valor único para cada fila del grano.** El tipo de transacción no cabe en la instantánea mensual (en un mes puede haber cero o veinte movimientos); el estado de la póliza sí.
- **Reutilizar antes que crear.** Al añadir los siniestros, de diez dimensiones seis ya existían. Esa reutilización es lo que justifica el almacén.
- **Una dimensión que crece al ritmo del hecho está mal ubicada.** La cardinalidad decide dónde vive cada atributo: lo que se repite mucho va a una dimensión; lo que es único por fila se queda como degenerada.
- **Las dimensiones sucias se aceptan y se documentan.** Reclamantes y talleres llegan sin identificador fiable: es mejor cargarlos con duplicados y avisar de que los recuentos son aproximados que bloquear la carga.
- **Un modelo no está terminado hasta que cuadra con el origen.** La práctica guiada termina conciliando filas e importes con el *staging* (diferencias 0) y respondiendo las preguntas de negocio solo con tablas del modelo.
