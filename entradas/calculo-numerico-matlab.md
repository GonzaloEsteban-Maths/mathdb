<!-- etiquetas: cálculo numérico, análisis de errores -->

# MATLAB para cálculo numérico

*Noviembre 2025 · Clases particulares · Simulación numérica, tema 1 · [Carpeta en Drive](https://drive.google.com/drive/folders/1erH_CJ_lk_cGWVDOdCEssPzVh0QMsSyM)*

Lo básico de MATLAB que hace falta para el resto de la asignatura: vectores y matrices, funciones anónimas y bucles que suman series hasta alcanzar una tolerancia. Termina con ejercicios de exámenes de otros años.

## Materiales

| Material | Qué es |
|---|---|
| [Enunciados del tema 1](https://drive.google.com/file/d/1sF2CRO1F-Z82-Lv1D9ONrcCsG5cUiwCX/view) | Hoja de 15 problemas: expresiones, matrices, condicionales, sucesiones, series, funciones, gráficas y el método de Jacobi (PDF, 6 págs.), y [problemas adicionales](https://drive.google.com/file/d/1aQ1UerK7kJXK4JoRIm7HYOa7VUQ03nc0/view) |
| [exercises_T1.m](https://drive.google.com/file/d/15LEHimmwFwPal5eDKWzqdZ5UHcYrOB1w/view) | Chuleta de sintaxis y ejercicios del tema: sucesiones, series de Taylor, funciones y gráficas |
| [exercises_T1_additionals.m](https://drive.google.com/file/d/1JxZJlYukJoBOfs6ld4JilfTY-kaFGzD6/view) | Problemas adicionales: Maclaurin de $\cos^2 x$, adjuntos, trayectorias a trozos |
| [Examen_basicos.m](https://drive.google.com/file/d/1D1ZkE88-qgtEKova2kGemXVPJVhxzuzb/view) | Ejercicios de exámenes de 2017, 2020 y 2021 resueltos |

## Ideas clave

**Vectores y matrices.** `[1,2,3]` es un vector fila y `[1;2;3]` uno columna; `'` traspone. `*` es el producto matricial y `.*`, `.^` operan componente a componente. `A(:,1)` toma una columna, `A(end,end)` el último elemento, y `[A;B]` o `[A,B]` concatenan por debajo o a la derecha. `linspace(a,b,n)` y `a:h:b` generan mallas de puntos.

**Funciones.** Las anónimas sirven para fórmulas, `f = @(x,y) x.^2 + y.^2`, y se pasan como argumento a otros métodos (todo el tema 2 y 3 depende de esto). Las funciones con `function ... end` van al final del script o en un archivo con su mismo nombre.

**Iterar hasta una tolerancia.** El patrón que se repite en todo el curso: se calcula un término, se acumula y se para cuando el error baja de `tol`. Por ejemplo, $e$ como suma de su serie:

$$e = \sum_{n=0}^{\infty} \frac{1}{n!}, \qquad \text{parar cuando } \Big|\sum_{k=0}^{n} \tfrac{1}{k!} - e\Big| < 10^{-6}$$

Igual se aproximan $\cos x$ por Maclaurin, $\ln x$ con $\sum \frac{(x-1)^n}{n\,x^n}$ o $\zeta(2) = \pi^2/6$ sumando $1/n^2$. Cuando no se conoce el valor exacto, se para al ser el último término menor que la tolerancia.

**Sucesiones recurrentes.** Para Fibonacci o $a_n = a_{n-1}^2$ solo se guardan los últimos términos, y el orden en que se actualizan importa: primero `a_0 = a_1` y después `a_1 = a_2`.

**Error absoluto y relativo.** $\lvert x - \hat{x} \rvert$ y $\frac{\lvert x - \hat{x} \rvert}{\lvert x \rvert}$: la forma de medir cuánto se acerca una aproximación, que reaparece en todos los temas.
