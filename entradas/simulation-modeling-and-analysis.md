<!-- etiquetas: simulación, probabilidad, estadística -->

# Simulation Modeling and Analysis

*Averill M. Law · 5.ª edición · McGraw-Hill, 2015 · ISBN 978-0-07-340132-4 · [Mi ejemplar en Drive](https://drive.google.com/file/d/1yWPXbSTePh_mIlunH87gvh-X2lcI5jDF/view) (privado)*

<img src="entradas/simulation-modeling-and-analysis/portada.jpg" alt="Portada de Simulation Modeling and Analysis, quinta edición, de Averill M. Law" width="220">

## Resumen

El manual de referencia de la **simulación de eventos discretos**: cómo construir un modelo de un sistema real (una fábrica, un banco, una red, un hospital), programarlo, validarlo y, sobre todo, **analizar sus resultados con rigor estadístico**. Law insiste en que un estudio de simulación no es un ejercicio de programación: una única ejecución no da «la respuesta», sino una estimación aleatoria que hay que tratar como tal.

El libro sigue el recorrido de un estudio completo:

- **Modelado (caps. 1-3).** Sistemas y modelos, el mecanismo de eventos discretos programado a mano en C (una cola y un inventario), sistemas complejos con la librería `simlib` y comparación de paquetes comerciales: Arena, ExtendSim y Simio.
- **Fundamentos y validez (caps. 4-5).** Repaso de probabilidad y estadística, y cómo conseguir modelos válidos y creíbles, distinguiendo validar de calibrar.
- **Entradas aleatorias (caps. 6-8).** Elegir y ajustar distribuciones de probabilidad a los datos, generadores de números aleatorios y métodos para generar variables aleatorias (transformada inversa, aceptación-rechazo…).
- **Análisis de salidas (caps. 9-12).** Simulaciones con final y en estado estacionario, comparación de alternativas, técnicas de reducción de varianza, diseño de experimentos, metamodelos y optimización.
- **Otros paradigmas (cap. 13).** Simulación basada en agentes, dinámica de sistemas, Monte Carlo y simulación en hoja de cálculo.

Sirve para un primer curso (caps. 1-4 y partes de 5-9 y 13), para uno avanzado (caps. 5-12) y como obra de consulta.

## Ideas clave

**Por qué simular.** Si el modelo matemático de un sistema es sencillo, se resuelve analíticamente. Los sistemas reales casi nunca lo son, y entonces se **simula**: se evalúa el modelo numéricamente con el ordenador y se recogen datos para *estimar* sus características. Es la alternativa a experimentar con el sistema real, que suele ser caro, arriesgado o imposible porque el sistema aún no existe.

**Tres formas de clasificar un modelo.** Estático o dinámico (si el tiempo interviene), determinista o estocástico (si tiene componentes aleatorias) y continuo o discreto (si el estado cambia de forma continua o a saltos). El libro trata sobre todo los **dinámicos, estocásticos y discretos**: la simulación de eventos discretos.

**Eventos y reloj.** El estado del sistema solo cambia en instantes concretos, los **eventos** (en una cola: una llegada o el fin de un servicio). Con el avance al **siguiente evento**, el reloj salta de un evento al siguiente y se salta los periodos en los que no pasa nada.

**Las piezas de todo simulador de eventos discretos.**

| Componente | Qué hace |
|---|---|
| Estado del sistema | Las variables que describen el sistema en un instante |
| Reloj | El tiempo simulado actual |
| Lista de eventos | Cuándo ocurrirá el próximo evento de cada tipo |
| Contadores estadísticos | Acumulan la información sobre el rendimiento |
| Rutina de tiempo | Busca el evento más próximo y adelanta el reloj |
| Rutinas de evento | Una por tipo de evento: actualizan el estado y los contadores y programan eventos futuros |
| Rutinas de librería | Generan observaciones aleatorias de las distribuciones del modelo |
| Generador de informes | Calcula las estimaciones al final |

**Una simulación da estimaciones, no respuestas.** En la cola M/M/1 del capítulo 1, con 1000 clientes, la espera media en cola sale 0,430 minutos cuando el valor teórico en estado estacionario es 0,5. Si se sube la tasa de llegadas de 1 a 1,98 clientes por minuto y se mantiene la misma regla de parada, la simulación da 17,4 minutos de espera frente a los 49,5 reales. La longitud de la ejecución no se puede elegir a ojo: el análisis estadístico de las salidas ocupa los capítulos 9 a 12.

**Estimar mejor con lo que ya se sabe.** Para estimar el tiempo total en el sistema es preferible estimar la espera en cola y sumarle el tiempo medio de servicio, que es conocido, que promediar los tiempos totales observados: los dos estimadores son insesgados, pero el primero tiene menos varianza. La regla general es sustituir lo estimado por su valor esperado siempre que se conozca.

## Índice

<details><summary>1 · Basic Simulation Modeling (p. 1)</summary>

Naturaleza de la simulación · Sistemas, modelos y simulación · Simulación de eventos discretos · Simulación de una cola de un servidor · Simulación de un sistema de inventario · Simulación paralela y distribuida (HLA) · Pasos de un estudio de simulación · Ventajas, inconvenientes y trampas · Apéndices: avance de tiempo fijo y teoría de colas
</details>

<details><summary>2 · Modeling Complex Systems (p. 85)</summary>

Procesamiento de listas · El lenguaje `simlib` · Cola de un servidor con `simlib` · Ordenador de tiempo compartido · Banco con varios cajeros y cambio de cola · Taller (*job shop*) · Gestión eficiente de la lista de eventos
</details>

<details><summary>3 · Simulation Software (p. 181)</summary>

Paquetes frente a lenguajes de programación · Clasificación del software · Funcionalidades deseables · Arena, ExtendSim y Simio · Simulación orientada a objetos · Paquetes orientados a aplicaciones
</details>

<details><summary>4 · Review of Basic Probability and Statistics (p. 214)</summary>

Variables aleatorias · Datos de salida y procesos estocásticos · Estimación de medias, varianzas y correlaciones · Intervalos de confianza y contrastes · Ley fuerte de los grandes números · El peligro de sustituir una distribución por su media
</details>

<details><summary>5 · Building Valid, Credible, and Appropriately Detailed Simulation Models (p. 246)</summary>

Nivel de detalle del modelo · Verificación del programa · Técnicas para la validez y la credibilidad · Papel de la dirección · Comparación estadística de observaciones reales y simuladas
</details>

<details><summary>6 · Selecting Input Probability Distributions (p. 279)</summary>

Distribuciones continuas, discretas y empíricas · Independencia de la muestra · Hipotetizar familias, estimar parámetros y contrastar el ajuste · ExpertFit · Distribuciones desplazadas, truncadas y de Bézier · Distribuciones multivariantes y procesos · Elegir sin datos · Procesos de llegada (Poisson, no estacionarios, por lotes)
</details>

<details><summary>7 · Random-Number Generators (p. 393)</summary>

Generadores congruenciales lineales · Generadores compuestos y de registro de desplazamiento · Contrastes empíricos y teóricos
</details>

<details><summary>8 · Generating Random Variates (p. 426)</summary>

Transformada inversa, composición, convolución, aceptación-rechazo, cociente de uniformes · Variables continuas y discretas · Vectores aleatorios y variables correlacionadas · Procesos de llegada
</details>

<details><summary>9 · Output Data Analysis for a Single System (p. 488)</summary>

Comportamiento transitorio y estacionario · Simulaciones con final · Parámetros en estado estacionario: el transitorio inicial, replicación y borrado · Ciclos regenerativos · Varias medidas de rendimiento
</details>

<details><summary>10 · Comparing Alternative System Configurations (p. 556)</summary>

Intervalos de confianza para dos sistemas (*t* pareada) · Comparación de más de dos sistemas · Selección del mejor sistema (*ranking and selection*)
</details>

<details><summary>11 · Variance-Reduction Techniques (p. 587)</summary>

Números aleatorios comunes · Variables antitéticas · Variables de control · Estimación indirecta · Condicionamiento
</details>

<details><summary>12 · Experimental Design and Optimization (p. 629)</summary>

Diseños factoriales 2<sup>k</sup> y fraccionales · Superficies de respuesta y metamodelos · Diseños que llenan el espacio y *kriging* · Optimización basada en simulación
</details>

<details><summary>13 · Agent-Based Simulation and System Dynamics (p. 693)</summary>

Simulación basada en agentes · Simulación continua y dinámica de sistemas · Simulación combinada discreta-continua · Monte Carlo · Simulación en hoja de cálculo
</details>

<details><summary>14 · Simulation of Manufacturing Systems (en la web del libro)</summary>

Capítulo publicado aparte en la web de la editorial.
</details>
