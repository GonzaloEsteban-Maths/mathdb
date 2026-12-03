<!-- etiquetas: probabilidad, estadística, simulación -->

# Distribuciones de probabilidad

*Diciembre 2025 · Clases particulares · Simulación numérica, tema 5 · [Carpeta en Drive](https://drive.google.com/drive/folders/1Wd3IEzyrj2k9RHyHQ3n3ozvI_G6pSXcF) · Repetido en Laner, módulo 6 ([Ejercicios avanzados](https://drive.google.com/drive/folders/1mKrIqZ_XGcjbQYEkSsirq4lPuq0uzw-l))*

Cómo pasar de una fórmula (una PDF o una CDF) a respuestas concretas: probabilidades, media, mediana y moda, y una muestra aleatoria que siga esa distribución. Nueve problemas de examen, con tiempos de vida, plantaciones, partículas o el Sol, que se resuelven con las mismas cuatro herramientas. Es la base de los [métodos de Montecarlo](#calculo-numerico-montecarlo).

## Materiales

| Material | Qué es |
|---|---|
| [Enunciados](https://drive.google.com/file/d/1io4uMqBwoEkyDjo7Nchw0a9HiZ34-_7x/view) | Nueve problemas de examen en inglés (PDF, 6 págs.); también en [Word](https://drive.google.com/file/d/1EilcnMx86GCLSWHMXZTF_2Lra5dMjeZe/view) |
| [Ejercicios.m](https://drive.google.com/file/d/13jjKchjH6jbJgi8pERgI-pLOxZ_6Lnld/view) | Resuelve la normal, el gato de Schrödinger y los pájaros; [ejecutado, con sus gráficas](#calculo-numerico-montecarlo-codigo) |
| [Calcular_CDF.m](https://drive.google.com/file/d/10wtdlhlpdBbFcJTBSYdfnTdRe9a27oBe/view) | Integra simbólicamente una PDF para obtener la CDF |
| [Invertir_CDF.m](https://drive.google.com/file/d/14d0rP4fQjPqAQsF5vGy6owNIZ1gWFjUL/view) | Calcula $F^{-1}$ con `finverse` |
| [media_moda_mediana_teorica.m](https://drive.google.com/file/d/1KcqvCjRYwgKEjkpwfB18cBOdtdyj9pRA/view) | Media, mediana y moda exactas a partir de la PDF o de la CDF |

## Ideas clave

**PDF, CDF y supervivencia.** La densidad $f$ da probabilidades al integrarla, y la CDF las acumula:

$$F(x) = P(X \le x) = \int_{-\infty}^{x} f(t)\,dt, \qquad f(x) = F'(x)$$

Casi todas las preguntas se reducen a evaluar $F$: $P(a < X < b) = F(b) - F(a)$, y la probabilidad de «seguir vivo» en $t$ es la supervivencia $S(t) = 1 - F(t)$. Toda PDF debe integrar 1, y si no lo hace se divide por su integral, que es la constante de normalización.

**Media, mediana y moda.** La media es $E[X] = \int x\,f(x)\,dx$, la mediana resuelve $F(x) = 1/2$ y la moda es el máximo de la PDF, $f'(x) = 0$. Solo coinciden en distribuciones simétricas y unimodales, como la normal: si no coinciden, la variable no puede ser normal.

**Transformada inversa.** Si $U$ es uniforme en $(0, 1)$, entonces $X = F^{-1}(U)$ sigue la distribución $F$. Basta con despejar $x$ en $u = F(x)$:

| Distribución | CDF | Generador |
|---|---|---|
| Exponencial | $1 - e^{-\lambda t}$ | $t = -\ln U/\lambda$ |
| Gompertz | $1 - \exp[-k(e^{bx} - 1)]$ | $x = \ln\!\left(1 - \ln(1-U)/k\right)/b$ |
| Coseno en $[-\pi/2, \pi/2]$ | $(1 + \sin\theta)/2$ | $\theta = \arcsin(2U - 1)$ |

La muestra se valida dibujando su histograma normalizado (`'Normalization','pdf'`) encima de la PDF teórica, y su CDF empírica encima de $F$.

![Arriba, histograma normalizado de 100.000 edades simuladas con la PDF de Gompertz encima; abajo, CDF empírica frente a la teórica](entradas/calculo-numerico-montecarlo/pajaros.png)

*Pájaros con CDF de Gompertz, con $k = 0{,}2$ y $b = 1{,}2$: 100.000 edades generadas con la transformada inversa, frente a la PDF y la CDF teóricas. Gráfica de `Ejercicios.m`.*

**Cambio de variable.** Si $x = g(\theta)$, la densidad no se conserva: $f_X(x) = f_\Theta(\theta)\,\lvert d\theta/dx\rvert$. Un ángulo uniforme proyectado en un detector plano, con $x = L\tan\theta$, se concentra en el centro. Está resuelto en el [tema de Montecarlo](#calculo-numerico-montecarlo).

**La normal.** La probabilidad de caer a $m$ desviaciones de la media es la misma para cualquier $\mu$ y $\sigma$: 68,27 % con $m = 1$, 95,45 % con $m = 2$ y 99,73 % con $m = 3$. Por eso el 99,5 % del enunciado se alcanza con $m = 3$.

**Tres formas de llegar al mismo número.** Cada pregunta se puede responder con la fórmula exacta, con integración numérica (`integral`, `trapz`) o con Montecarlo (contar la fracción de la muestra que cumple la condición). Comparar las tres es la mejor comprobación del código.

## Problemas del enunciado

Los valores de los problemas sin resolver en la carpeta se han calculado para esta página con integración numérica en Octave, como referencia para comprobar soluciones.

| Problema | Distribución | Resultado |
|---|---|---|
| Regla del 68 % | Normal | 68,27 %; el 99,5 % pide $m = 3$ (resuelto en `Ejercicios.m`) |
| Gato de Schrödinger | Exponencial, $\lambda = 9 \times 10^{-5}$ s⁻¹ | Mediana 7702 s, media 11.111 s, el 5 % sigue vivo a las 9,25 h (resuelto) |
| Pájaros | Gompertz | Mediana 1,25 años, 13,5 % vivos a los 2 años, 15,2 % muertos antes de 6 meses (resuelto) |
| Detector de partículas | Uniforme y cambio de variable | Resuelto en [Montecarlo](#calculo-numerico-montecarlo) |
| Difusión en un perfil de energía | Uniforme, normal y *random walk* | Resuelto en [Montecarlo](#calculo-numerico-montecarlo) |
| Distribución de Dagum, $c = 6$, $\alpha = 10$, $\beta = 5$ | $F = \left(1 + (x/c)^{-\alpha}\right)^{-\beta}$ | Media 7,46, mediana 7,26, moda 6,97, $\sigma = 1{,}10$, $P(x < 6) = 1/32$, $P(x > 8) = 0{,}240$, $P(6 < x < 7) = 0{,}348$, percentil 80: 8,17 |
| Cuerpo negro a 5800 K | Ley de Planck normalizada | Pico en 500 nm; visible (400–700 nm) 36,8 %, infrarrojo 50,8 % |
| Plantaciones | $F = 1 - (1 - x^2)^{1{,}7}$ | Mediana 0,5787, media 0,565, moda $1/\sqrt{2{,}4} = 0{,}645$, cosecha catastrófica 10,4 %, máxima 5,9 % |
| PDF coseno | $A\cos\theta$ en $[-\pi/2, \pi/2]$ | $A = 1/2$, media, mediana y moda 0, $\sigma = \sqrt{\pi^2/4 - 2} = 0{,}684$, $P(\theta > 1) = 0{,}079$ |

### Lo aprendido

- **La moda de una muestra es ruidosa.** `Ejercicios.m` redondea las edades a décimas y toma la más frecuente: sale 1,2 años, pero la PDF de Gompertz es casi plana cerca del pico y el máximo exacto, $\ln(1/k)/b$, está en 1,34. Mejor derivar la PDF.
- **Media distinta de la mediana es asimetría.** En Dagum, moda 6,97 < mediana 7,26 < media 7,46: la cola derecha arrastra la media hacia arriba, así que la distribución no es normal.
- **Revisar qué se le pasa a cada función.** Las funciones simbólicas reciben la PDF $\lambda e^{-\lambda x}$ donde esperan la CDF, y uno de los casos de la normal aplica un logaritmo que la deja de hacer normal. Los dos fallos están explicados en la [página del código](#calculo-numerico-montecarlo-codigo).
