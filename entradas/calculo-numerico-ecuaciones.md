<!-- etiquetas: cálculo numérico, álgebra lineal, análisis de errores -->

# Sistemas de ecuaciones lineales y no lineales

*Noviembre 2025 · Clases particulares · Simulación numérica, tema 2 · [Carpeta en Drive](https://drive.google.com/drive/folders/1dMupvhLwDFZc6I2IBK9no28Vg8bCXOkR)*

Cómo resolver $A\mathbf{x} = \mathbf{b}$ con eliminación gaussiana y factorización LU programadas a mano, y cómo encontrar raíces de $f(x) = 0$ con bisección y Newton-Raphson, también en varias dimensiones.

## Materiales

| Material | Qué es |
|---|---|
| Enunciados del tema 2 | Sistemas lineales: [problemas](https://drive.google.com/file/d/16gl6_V2eEIGt3g0eEvLl0s5ccX_wavKW/view) (existencia de solución, LU, condicionamiento) y [adicionales](https://drive.google.com/file/d/1dCUEQau8p1QzU7klYAr_djHXIsJvBdWi/view). No lineales: [problemas](https://drive.google.com/file/d/1lZWXhEvJMsFy0NVG362JhPoowF9VkJo0/view) y [adicionales](https://drive.google.com/file/d/1Fm-jJv9y7lDfI3Du5eHfbXM2NVfcy4mT/view) |
| [Apuntes de los temas 2 y 3](https://drive.google.com/file/d/1gPEDeymhSrqnpjzDtxwd00SF6nZimopu/view) | Pizarra de clase (PDF, 13 págs.; págs. 1-8 de este tema) |
| [Linear systems](https://drive.google.com/drive/folders/1T5BbmOvwA40i1zsmtHSvlAstB7dIv4M0) | `gauss.m`, `gauss_P.m`, sustitución hacia delante y hacia atrás, `Ejemplo_LU.m` y `Ejercicios_T2.m` |
| [Non-linear](https://drive.google.com/drive/folders/1zXTfuuXHGX6NFyF07EQF0X0tGl5ItmGM) | `bisection.m`, `newton_raphson.m`, `newton_raphson_system.m`, `Jacobiano.m` y `Ejercicios_T2_NonLinear.m` |

## Sistemas lineales

**Tres formas de resolver $A\mathbf{x} = \mathbf{b}$.** En MATLAB basta `A\b`. Para entender qué hace por dentro:

1. **LU**: $A = LU$ con $L$ triangular inferior y $U$ superior. Se resuelve $L\mathbf{y} = \mathbf{b}$ por sustitución hacia delante y luego $U\mathbf{x} = \mathbf{y}$ hacia atrás.
2. **LU con pivoteo, $PA = LU$**: si aparece un cero (o casi) en la diagonal, la LU simple falla. Se intercambian filas para usar como pivote el mayor valor absoluto de la columna, y la matriz de permutación $P$ guarda los cambios: se resuelve con $P\mathbf{b}$.
3. **Sin funciones de MATLAB**: `gauss.m` y `gauss_P.m` implementan las dos factorizaciones a mano, con el aviso de pivote nulo si $A$ es singular.

**Antes de resolver, analizar la matriz.** Hay solución si $\operatorname{rang}(A) = \operatorname{rang}(A|\mathbf{b})$, y es única si además el rango es $n$. También se comprueba si es simétrica y definida positiva (todos los autovalores positivos), si es diagonalmente dominante y si sus menores principales son no nulos, condición para que exista la LU sin pivoteo.

**Condicionamiento.** Una perturbación pequeña en $\mathbf{b}$ puede cambiar mucho la solución. El número de condición $\kappa(A)$ (`cond(A)`) acota cuánto:

$$\frac{\|\delta \mathbf{x}\|}{\|\mathbf{x}\|} \le \kappa(A)\,\frac{\|\delta \mathbf{b}\|}{\|\mathbf{b}\|}$$

En el ejercicio, una matriz con filas casi iguales (1 frente a 1,0001) dispara el error relativo de la solución.

## Ecuaciones no lineales

**Bisección.** Si $f$ es continua y $f(a)\,f(b) < 0$, hay una raíz en $[a,b]$. Se toma el punto medio $c$ y se queda la mitad donde $f$ cambia de signo, hasta que el intervalo mide menos que la tolerancia. Siempre converge, pero despacio: el error se divide por dos en cada paso.

![Pizarra de clase: condiciones del método de la bisección y una curva cortando el eje con los puntos a, b y los puntos medios c1 y c2](entradas/calculo-numerico-ecuaciones/biseccion.png)

*Bisección: según el signo de $f(a)\,f(c)$ el nuevo intervalo es $[a, c]$ o $[c, b]$. De los apuntes de clase.*

**Newton-Raphson.** Sigue la tangente hasta cortar el eje:

$$x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$$

Converge mucho más rápido, pero solo *localmente*: hace falta empezar cerca de la raíz, que $f'$ no se anule y evitar arrancar junto a máximos o mínimos, donde la tangente es casi horizontal y manda la iteración lejos.

**Newton en varias dimensiones.** Para un sistema $F(\mathbf{x}) = \mathbf{0}$ la derivada pasa a ser la matriz jacobiana $J_F$, que debe ser invertible:

$$\mathbf{x}_{n+1} = \mathbf{x}_n - J_F(\mathbf{x}_n)^{-1} F(\mathbf{x}_n)$$

El ejercicio de clase busca el punto de equilibrio de tres fuerzas que tiran hacia los vértices $(0,0)$, $(1,0)$ y $(0,1)$, partiendo de $\mathbf{x}_0 = (0{,}3;\ 0{,}3)$.
