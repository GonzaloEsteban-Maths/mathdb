<!-- etiquetas: cálculo numérico, simulación, probabilidad -->

# Métodos de Montecarlo

*Diciembre 2025 · Clases particulares · Simulación numérica, tema 5 · [Carpeta en Drive](https://drive.google.com/drive/folders/138Np0T4yV8hMsQj-RhDL8wDnxgJ-E7O-)*

Cómo resolver con números aleatorios problemas que no tienen nada de aleatorio, como un área o un volumen, y cómo simular procesos que sí lo son: tiempos de vida, difusión de partículas y reacciones químicas molécula a molécula. Cuatro bloques (*hit and miss*, distribuciones, *random walk* y Montecarlo cinético), todos con su código ejecutado y sus gráficas.

## Materiales

| Material | Qué es |
|---|---|
| [Código ejecutado, con gráficas](#calculo-numerico-montecarlo-codigo) | Los diez scripts del tema tal cual, sus figuras y los fallos encontrados al ejecutarlos |
| [Teoría: Monte Carlo Methods](https://drive.google.com/file/d/1HeexVxxfe60uJCMvx-kjlCqzSE2vkWrd/view) | Diapositivas del profesor (PDF) |
| [01 - Hit and miss](https://drive.google.com/drive/folders/1FuS_XNf225TDbBglvYIbV-Gfni8SaPKn) | [Enunciados](https://drive.google.com/file/d/1E9rs36ACZnZGGxzsc4OcHIFw9ofWcnuH/view) (casquete esférico, dardos, media luna, triángulo, manto terrestre) y `Ejercicios_hitandmiss.m` |
| [02 - Distribuciones](https://drive.google.com/drive/folders/1Wd3IEzyrj2k9RHyHQ3n3ozvI_G6pSXcF) | [Enunciados](https://drive.google.com/file/d/1io4uMqBwoEkyDjo7Nchw0a9HiZ34-_7x/view) (6 págs.), `Ejercicios.m` y tres funciones simbólicas para CDF, inversa, media, mediana y moda |
| [03 - Random walk](https://drive.google.com/drive/folders/1M9LUOoT0C2j-Eo7Wx158We38RHFccoXb) | Enunciados, `Ejercicio1.m` (partículas en un perfil de energía) y `Ejercicio2.m` (difusión de iones en 3D) |
| [04 - KMC](https://drive.google.com/drive/folders/158xUpRUl7FbrNRP_luB_GYndSXaC3SQZ) | Enunciados, `KMC.m` (polimerización) y `KMC_poisson.m` (llamadas de *spam*) |

## Ideas clave

**Hit and miss.** Para medir una región $R$ se la encierra en una caja de volumen $V_\text{caja}$, se lanzan $N$ puntos uniformes y se cuenta qué fracción cae dentro:

$$V_R \approx V_\text{caja}\,\frac{n_\text{dentro}}{N}$$

El número de aciertos es binomial, así que el error relativo baja como $1/\sqrt{N}$: para ganar una cifra decimal hay que multiplicar los puntos por 100. Repetir la simulación muchas veces da una distribución de estimaciones aproximadamente normal (teorema central del límite) centrada en el valor exacto.

![Izquierda: puntos aleatorios en una caja, en azul los que caen dentro del casquete esférico. Derecha: histograma de 400 estimaciones del volumen, centrado en el valor exacto 0,905](entradas/calculo-numerico-montecarlo/casquete.png)

*Casquete esférico de radio 1 y altura 0,6: 400 ejecuciones de 1000 puntos dan $0{,}905 \pm 0{,}037$, frente al exacto $\pi h^2(3r-h)/3 = 0{,}9048$. La desviación coincide con la binomial, $2{,}4\sqrt{p(1-p)/N} = 0{,}037$.*

**Transformada inversa.** Si $U$ es uniforme en $(0, 1)$ y $F$ es una CDF, $X = F^{-1}(U)$ sigue esa distribución. Para la exponencial, $F(t) = 1 - e^{-\lambda t}$ da $t = -\ln U / \lambda$, el generador que se usa en todo el tema. Con un histograma normalizado (`'Normalization','pdf'`) se comprueba la muestra contra la PDF teórica.

**Cambio de variable.** Si $x = g(\theta)$, la densidad se transforma con la derivada: $f_X(x) = f_\Theta(\theta)\,\lvert d\theta/dx \rvert$. Un ángulo uniforme proyectado sobre un detector plano, $x = L\tan\theta$, deja de ser uniforme y se concentra en el centro.

**Random walk.** Cada partícula da saltos aleatorios. Sin fuerzas, la distancia cuadrática media crece linealmente con el número de saltos, $\langle r^2 \rangle = n\,a^2$, y el RMS como $\sqrt{n}$. Un campo que favorece una dirección añade una deriva que crece como $n$ y domina enseguida. Con una regla de aceptación (aceptar el salto solo si no sube la energía) el *random walk* explora un perfil de energía.

**Montecarlo cinético (KMC).** Cada reacción tiene una tasa $r_i$, que para $aA + bB \to C$ vale $r = k\,n_A^a\,n_B^b$, y la tasa total es $R = \sum r_i$. En cada paso:

1. el tiempo hasta el siguiente evento es exponencial, $\Delta t = -\ln u_1 / R$, y se suma al reloj;
2. el evento se elige con probabilidad $r_i / R$, comparando $u_2 R$ con las sumas acumuladas;
3. se actualizan las poblaciones y se repite.

Con una sola reacción de tasa constante $\lambda$, el número de eventos en un tiempo $T$ es una Poisson de media $\lambda T$.

![Histograma del número de llamadas en 30 días para 20.000 familias junto a la distribución de Poisson teórica](entradas/calculo-numerico-montecarlo/poisson-histograma.png)

*Llamadas de* spam *en 30 días con 2 por semana, simuladas con KMC para 20.000 familias, frente a la Poisson teórica. La [página del código](#calculo-numerico-montecarlo-codigo) explica por qué las dos están desplazadas una unidad.*

## Resultados

Al ejecutar el código salieron bien casi todos los problemas, y también tres fallos que no se veían a simple vista. Todos están explicados, con sus gráficas, en la [página del código](#calculo-numerico-montecarlo-codigo).

| Problema | Resultado |
|---|---|
| Casquete esférico | $0{,}961$ con 2000 puntos y $0{,}905$ de media en 400 ejecuciones, frente al exacto $0{,}9048$ |
| Triángulo | $7{,}61$ con $10^4$ puntos, frente al exacto $7{,}5$ |
| Dardos | **Fallo, ya corregido**: cada partida solo contaba el último dardo, y la media salía 6,9 en lugar de 69,1 |
| Gato de Schrödinger, exponencial | Mediana 7702 s, vida media 11.111 s; el 5 % sigue vivo a las 9,25 h |
| Pájaros (Gompertz) | Media 1,24 y mediana 1,25 años, 13,5 % vivos a los 2 años; la PDF no es simétrica, así que no es normal |
| Detector de partículas | **Fallo, ya corregido**: se aplicaba $\arctan(\theta/L)$ en lugar de $x = L\tan\theta$, y $P(\lvert x\rvert > 3)$ salía 0 en vez de 0,029 |
| Iones en 3D | Sin campo, RMS de 32 y 100 µm, que es $\sqrt{n}$, y con campo la deriva lleva a A a ~440 µm y a B a ~4400 µm |
| Polimerización (KMC) | 9,4 millones de eventos en 10 minutos; se consume el 94 % del monómero |
| Llamadas (Poisson) | **Fallo, ya corregido**: se contaba la llamada que cae fuera del plazo, y la media salía 9,57 en lugar de $\lambda T = 8{,}57$ |

### Lo aprendido

- **Comparar siempre con un valor exacto.** Un área o una media teórica conocidas son el mejor test de un código de Montecarlo: los fallos de los dardos y de Poisson solo se ven así.
- **Dos errores pueden taparse entre sí.** En Poisson, la simulación cuenta una llamada de más y la curva teórica está dibujada una posición más a la derecha, así que la gráfica parece perfecta.
- **El error de Montecarlo es predecible.** Con la binomial se sabe de antemano cuántos puntos hacen falta para una precisión dada, sin ensayo y error.
