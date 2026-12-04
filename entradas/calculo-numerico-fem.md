<!-- etiquetas: cálculo numérico, ecuaciones diferenciales, álgebra lineal -->

# Elementos finitos (FEM)

*Diciembre 2025 - enero 2026 · Clases particulares · Simulación numérica, tema 4 · [Carpeta en Drive](https://drive.google.com/drive/folders/1xzDlDaPG49PGqHGujJagYKoxAgxTotbz)*

El método de elementos finitos para la ecuación de Poisson en 2D: conducción de calor en equilibrio y, con el mismo código, conducción eléctrica. El tema termina con el trabajo entregable: pasar el *solver* de cuadriláteros a triángulos y simular con los dos un **MOSFET** de tres materiales.

## Materiales

| Material | Qué es |
|---|---|
| [Enunciados del tema 4](https://drive.google.com/file/d/1ZodKH6U5EzEcoyle1XCnCzAvbjoYva3l/view) | Hoja de 5 problemas de elementos finitos (PDF, versión de 2024; su numeración no coincide del todo con la de los ejercicios resueltos), y [problemas adicionales](https://drive.google.com/file/d/1cVxCKT_blUDp7iWQySYbO4TLKQf3gBxO/view) |
| [Primera clase de FEM](https://drive.google.com/file/d/1SaHvCLSFqBp3GA7ZYBozxW-Fkt56xkzw/view) | Pizarra (PDF): formulación débil, funciones de forma y el triángulo lineal |
| [Clase de FEM](https://drive.google.com/file/d/1voMLSrXi6cq6G_OfGpa7FmMh6qjzJPu9/view) | Pizarra (PDF): elementos 1D cuadráticos, jacobiano y los problemas 4 y 5 |
| [Teoría y ejercicios](https://drive.google.com/drive/folders/1ccGyVpVQgm49hKXrzf_ZF7BITMunPwhK) | Diapositivas y boletines del profesor (T4.1-T4.3, problemas) |
| [Funciones del profesor](https://drive.google.com/drive/folders/11_zwCKUwYIGkcQmpCElqTfJlNQeLjSls) | El *solver* de calor 2D con cuadriláteros (`FEM_heat_2D_example1.m`, `..._automesh.m` y sus funciones auxiliares) |
| [Ejercicios resueltos](https://drive.google.com/drive/folders/1xzDlDaPG49PGqHGujJagYKoxAgxTotbz) | Problemas 1 a 5 y adicionales, cada uno en su carpeta |
| [Trabajo entregable](https://drive.google.com/drive/folders/14gPArvV3SgaXXrf2kaTd053r0CD4EK4l) | [Enunciado](https://drive.google.com/file/d/1o6dVF7cy1lTmVwzTr8Ent0osX3qoNOWV/view), [informe](https://drive.google.com/file/d/1DYuO76CIMvSth7huRcFJLnR_QjjjzW2A/view) (de Adriana García e Iratxe Fernández) y código para cuadrados y triángulos |
| [Código MATLAB del MOSFET](#calculo-numerico-fem-mosfet) | El código original del trabajo, ejecutado, con sus gráficas y el fallo encontrado |

## Ideas clave

**De la ecuación a la forma débil.** El equilibrio térmico es una EDP elíptica, $k\nabla^2 T = -r$, que en forma fuerte pide $T \in C^2$. Multiplicándola por una función de prueba $w$ que se anula donde $T$ está fijada (Dirichlet) e integrando por partes, se llega a la forma débil, que solo pide $T \in C^1$:

$$-\int_\Omega k\,\nabla T \cdot \nabla w \, d\Omega = \int_\Omega w\, r \, d\Omega + \int_{\partial\Omega_N} w\, q \, d\Gamma$$

Las condiciones de Neumann, el flujo $q$, entran solas en la integral de contorno.

**Discretizar.** El dominio se divide en elementos y la temperatura solo se calcula en los nodos. Dentro de cada elemento se interpola con las **funciones de forma** $N_i$, que valen 1 en su nodo y 0 en los demás y suman 1 en todo punto:

$$T(\xi, \eta) = \sum_i N_i(\xi, \eta)\, T_i$$

![Pizarra de clase: una malla rectangular de elementos con un elemento sombreado, sus cuatro nodos con temperatura T y un flujo q entrando por la izquierda](entradas/calculo-numerico-fem/malla.png)

*Malla 2D: en cada elemento la temperatura se interpola a través de los nodos. De la pizarra de la primera clase.*

**Elemento de referencia y jacobiano.** Cada elemento real se lleva a uno de referencia en coordenadas naturales $(\xi, \eta)$, donde las $N_i$ son siempre las mismas. El jacobiano $J$ hace el cambio de coordenadas: transforma las derivadas naturales en derivadas reales, con la matriz $B = J^{-T}\,\partial N/\partial\xi$, y su determinante escala las integrales.

![Pizarra de clase: un triángulo en coordenadas reales (x, y) se transforma en el triángulo de referencia con vértices (0,0), (1,0) y (0,1)](entradas/calculo-numerico-fem/triangulo-referencia.png)

*Triángulo lineal: de coordenadas reales a las de referencia, con $N_1 = 1 - \xi - \eta$, $N_2 = \xi$, $N_3 = \eta$. De la pizarra de la primera clase.*

**Ensamblaje y solución.** La matriz de rigidez de cada elemento, $K_e = \int_{\Omega_e} k\, B^T B \, d\Omega$, se calcula con cuadratura de Gauss y se suma en la matriz global. Se fijan los nodos con temperatura conocida y se resuelve el sistema lineal para el resto (tema 2). Con $T$ en los nodos, el flujo sale de $\mathbf{q} = -k\,B\,\mathbf{T}$.

**Calor y electricidad son el mismo problema.** Cambiando la temperatura por el potencial, $T \to V$, el flujo de calor por la densidad de corriente, $\mathbf{q} \to \mathbf{J}$, y $k$ por la conductividad eléctrica, el mismo *solver* resuelve $\mathbf{J} = -k\nabla V$.

## Problemas de clase

| Problema | Qué se resuelve |
|---|---|
| 1 | Cubo con flujo y fuente interna: tipo de EDP, condiciones de contorno y qué funciones de prueba son válidas |
| 2 | Triángulo lineal: funciones de forma, jacobiano y gradiente a mano |
| 3 | Barra de acero con elemento 1D cuadrático: desplazamiento, deformación y tensión |
| 4 | Disipador de cobre con flujo entrante, con y sin pérdida de calor por volumen |
| 5 | Losa de hormigón de un reactor (malla 50 × 50): fuente uniforme, concentrada en el centro y con dos bordes aislados |

## Trabajo: MOSFET con cuadriláteros y triángulos

El enunciado pedía dos cosas:

1. **Pasar el *solver* de cuadriláteros bilineales (2D4N) a triángulos lineales (2D3N).** Hay que reescribir las funciones de forma, las derivadas naturales, el jacobiano, la matriz $B$ y la rigidez del elemento. En el triángulo las derivadas son constantes y basta un punto de Gauss, en el baricentro $(1/3, 1/3)$, mientras que el cuadrilátero necesita 2 × 2. Según el informe, el código se validó repitiendo el problema 4 con cada cuadrado partido en dos triángulos.
2. **Simular con las dos versiones un MOSFET muy simplificado**: sustrato p con $k = 1$, fuente, drenador y canal n con $k = 300$ y óxido de puerta con $k = 10^{-6}$ (conductividades en S/m), con $V_s = 5$ V, $V_g = 10$ V y $V_d = 0$ V. Se malla un rectángulo de 200 × 120 elementos, se eliminan los elementos de los huecos laterales y se asigna el material de cada elemento según la posición de su centro.

### Resultados

![Potencial en color y flechas de densidad de corriente en el MOSFET, resuelto con cuadriláteros: la corriente va de la fuente al drenador por el canal n bajo el óxido](entradas/calculo-numerico-fem/mosfet/cuadrilateros.png)

*Potencial y densidad de corriente con cuadriláteros. Ejecución del código en MATLAB.*

- **Físicamente se comporta como debe.** La corriente va de la fuente (5 V) al drenador (0 V) concentrada en el canal n, mucho más conductor, y el óxido aísla la puerta.
- **El informe concluía que los triángulos dan un 50 % menos de corriente**, y lo atribuía a que sus derivadas son constantes en cada elemento.
- **Al ejecutar el código, la causa resultó ser otra:** un fallo de una línea en `XY_deriv_2D3N.m`, que usa la inversa traspuesta del jacobiano en lugar de la inversa. Corregido (también en Drive), los triángulos dan $J_x = 3{,}790 \times 10^9$ A/m² en el canal frente a $3{,}788 \times 10^9$ con cuadriláteros: un 0,06 % de diferencia. El detalle, las gráficas de las tres versiones y el código completo están en la [página del código](#calculo-numerico-fem-mosfet).

### Lo aprendido

- **Una discrepancia grande entre dos discretizaciones de la misma malla es una pista de error, no un resultado.** Con elementos lineales y una malla tan fina, triángulos y cuadriláteros deberían coincidir.
- **El orden de los índices del jacobiano importa.** Cada función del *solver* debe usar la misma convención; en cuadriláteros rectangulares un error así no se ve porque $J$ es diagonal, pero en triángulos sí.
