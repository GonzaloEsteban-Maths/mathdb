<!-- etiquetas: cálculo numérico, ecuaciones diferenciales -->

# Ecuaciones diferenciales: diferencias finitas

*Diciembre 2025 · Clases particulares · Simulación numérica, tema 3 · [Carpeta en Drive](https://drive.google.com/drive/folders/1AsXVVZNVuqTZQPgImgmiL2dDhZXc1QZf)*

Cómo resolver numéricamente un problema de valor inicial $y' = f(t, y)$, $y(t_0) = y_0$: no se obtiene una fórmula para $y$, sino sus valores en una malla de puntos. Métodos de Euler explícito e implícito y del punto medio, con aplicaciones a un material viscoplástico y al crecimiento de una población.

## Materiales

| Material | Qué es |
|---|---|
| [Enunciados del tema 3](https://drive.google.com/file/d/17KAzZvDErUg5xvJ2JuWVEezO-jsKraJ6/view) | Hoja de 5 problemas de EDOs (PDF, 3 págs.); el quinto, calentar agua con una resistencia, no está resuelto en `Ejercicios_T3.m`. Y [problemas adicionales](https://drive.google.com/file/d/18iGGxAl6km85Fm-f_PxvTH1Q61jqWjLD/view) |
| [Apuntes de los temas 2 y 3](https://drive.google.com/file/d/1gPEDeymhSrqnpjzDtxwd00SF6nZimopu/view) | Pizarra de clase (PDF, 13 págs.; págs. 9-13 de este tema) |
| [Ejercicios_T3.m](https://drive.google.com/file/d/11hnXMydntasmSwJ-pIrLuyTuxD1tLTZH/view) | Los cuatro problemas del tema resueltos |
| [Funciones del tema](https://drive.google.com/drive/folders/1AsXVVZNVuqTZQPgImgmiL2dDhZXc1QZf) | `forward_euler.m`, `backward_euler_new.m`, `mid_point.m` y las versiones para sistemas `forward_euler_vec.m` y `backward_euler_vec.m` |

## Ideas clave

**La idea.** Se divide el intervalo en $n$ pasos de tamaño $h = (t_f - t_0)/n$ y, a partir de la condición inicial, se avanza punto a punto usando la pendiente que da la propia ecuación.

![Pizarra de clase: malla de puntos x0, x0+h, x0+2h en el eje x y la solución construida punto a punto desde la condición inicial](entradas/calculo-numerico-edos/diferencias-finitas.png)

*Diferencias finitas: desde $y(x_0) = y_0$ se avanza un paso $h$ cada vez siguiendo la pendiente $y' = u(x, y)$. De los apuntes de clase.*

**Euler explícito (*forward*).** Usa la pendiente en el punto conocido:

$$y_{n+1} = y_n + h\,f(t_n, y_n)$$

Es directo, pero con $h$ grande puede volverse inestable.

**Euler implícito (*backward*).** Usa la pendiente en el punto que se busca:

$$y_{n+1} = y_n + h\,f(t_{n+1}, y_{n+1})$$

$y_{n+1}$ aparece a los dos lados, así que en cada paso hay que resolver una ecuación no lineal con **Newton-Raphson** (tema 2) sobre $g(x) = x - h\,f(t_{n+1}, x) - y_n$. Por eso `backward_euler_new` necesita además la derivada $\partial f/\partial y$. Es más estable.

**Punto medio.** Un método explícito de segundo orden: da medio paso con Euler y usa la pendiente de ese punto intermedio para el paso completo:

$$y_{n+1} = y_n + h\,f\!\left(t_n + \tfrac{h}{2},\ y_n + \tfrac{h}{2} f(t_n, y_n)\right)$$

**Sistemas de EDOs.** Con varias incógnitas $y_1, y_2$ el esquema es el mismo con vectores, y en el implícito la derivada pasa a ser el jacobiano (versiones `_vec`).

## Problemas resueltos

| Problema | Ecuación | Qué se estudia |
|---|---|---|
| 1 | $u' = -u\cos t$, $u(0) = 1$, $t \in [0, 100]$ | Euler explícito frente a implícito con 1000 puntos |
| 2 | $u' = u\cos u$, $u(0) = 0{,}1$ | Punto medio con $h = 1$, $0{,}1$ y $0{,}01$ |
| 3 | $\sigma' = E\big(\dot\varepsilon - (\sigma/\sigma_y)^m\big)$ | Tensión de un material viscoplástico; efecto del número de pasos y de la velocidad de deformación |
| 4 | $u' = r\,u\,(1 - u/K)$, $u(0) = 2$ | Crecimiento logístico de una población de conejos en 120 días con $h = 1$, $0{,}1$ y $0{,}01$ |

La comparación de pasos es la lección práctica: si la solución cambia al reducir $h$, el paso era demasiado grande.
