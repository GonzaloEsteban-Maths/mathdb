<!-- etiquetas: programación, funciones, módulos -->

# 5 · Funciones II y módulos

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Formas de pasar parámetros (por posición, por nombre, con valores por defecto, `*args` y `**kwargs`), qué ocurre con los datos que recibe una función y la recursividad. Después, cómo repartir el código en **módulos** e importarlos, y cómo instalar librerías con `pip`. Sesión de **2-3 horas**, que termina reescribiendo la calculadora con funciones.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-05-funciones-modulos-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-05-funciones-modulos/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-05-funciones-modulos-ejercicios) | Funciones con parámetros, un módulo propio y la calculadora con funciones |
| [Ejercicios (PDF)](entradas/python-05-funciones-modulos/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## Paso de parámetros

Tomemos una función que evalúa $f(x) = ax^2 + bx + c$:

```python
def evaluar_cuadratica(a, b, c, x):
    return a*x*x + b*x + c
```

**Por posición.** Los argumentos se asignan en el orden de la definición. Es lo más corto, pero hay que recordar el orden.

```python
evaluar_cuadratica(2, 2, 3, 8)                  # 2·64 + 2·8 + 3 = 147
```

**Por nombre (clave-valor).** Si se indica el nombre de cada parámetro, el orden da igual. Se pueden mezclar ambas formas, pero los argumentos con nombre van **siempre al final**.

```python
evaluar_cuadratica(x=8, c=3, a=2, b=2)          # 147
evaluar_cuadratica(2, 2, x=8, c=3)              # 147
# evaluar_cuadratica(a=2, 2, 3, 8)              # SyntaxError
```

**Solo por nombre.** Un `*` en la definición obliga a pasar por nombre todos los parámetros que van detrás:

```python
def evaluar_cuadratica(*, a, b, c, x):
    return a*x*x + b*x + c

evaluar_cuadratica(a=2, b=2, c=3, x=8)          # bien
# evaluar_cuadratica(2, 2, 3, 8)                # TypeError
```

**Valores por defecto.** Un parámetro con valor por defecto se puede omitir. Los parámetros sin valor por defecto deben ir **antes**:

```python
def evaluar_cuadratica(x, a=0, b=0, c=0):
    return a*x*x + b*x + c

evaluar_cuadratica(8, a=1, c=3)   # f(x) = x² + 3 en x = 8 → 67
```

### *args y **kwargs

Sirven para aceptar un número **variable** de argumentos. No es algo que escribiremos a menudo, pero aparece mucho en la documentación de las librerías.

- `*args` recoge en una **tupla** los argumentos posicionales sobrantes.
- `**kwargs` recoge en un **diccionario** los argumentos con nombre sobrantes.

```python
def imprime_lineas(primera, *resto):
    print(primera.upper())
    for linea in resto:
        print(linea.capitalize())

imprime_lineas("título", "primera línea", "segunda línea")

def ficha(**datos):
    for clave, valor in datos.items():
        print(f"{clave} = {valor}")

ficha(nombre="Juan", edad=30, ciudad="Madrid")
```

Los nombres `args` y `kwargs` son una costumbre: lo que importa son los asteriscos. Lo mismo se puede conseguir pasando una tupla o un diccionario como argumento normal.

## ¿Qué pasa con los datos que recibe una función?

Depende de si el tipo es inmutable o mutable:

- **Tipos simples** (`int`, `float`, `str`, `bool`): la función trabaja con su propio valor. Cambiarlo dentro no afecta a la variable de fuera.
- **Colecciones** (`list`, `dict`, `set`): la función recibe una referencia al mismo objeto. Si lo modifica, el cambio se ve fuera.

```python
def doblar(numero):
    numero = numero * 2

def doblar_lista(numeros):
    for i in range(len(numeros)):
        numeros[i] *= 2

n = 10
doblar(n)
print(n)              # 10: no cambia

lista = [10, 50, 100]
doblar_lista(lista)
print(lista)          # [20, 100, 200]: sí cambia
```

Si quieres el efecto contrario: con un tipo simple, **devuelve** el valor nuevo y reasígnalo (`n = doblar(n)`); con una colección, **pasa una copia** (`doblar_lista(lista[:])` o `lista.copy()`).

## Recursividad

Una función **recursiva** se llama a sí misma hasta llegar a un **caso base** que no necesita más llamadas. Compara las dos versiones del factorial:

```python
def factorial_iterativo(n):
    resultado = 1
    for i in range(1, n + 1):
        resultado *= i
    return resultado

def factorial_recursivo(n):
    if n == 0:                                  # caso base
        return 1
    return n * factorial_recursivo(n - 1)       # llamada recursiva
```

La versión recursiva es más corta y elegante, pero cada llamada ocupa memoria, y Python corta a partir de unas 1000 llamadas anidadas con un `RecursionError`. En general, la versión iterativa es más eficiente.

## Módulos

Un **módulo** es un archivo `.py` con funciones, variables y clases que se pueden reutilizar desde otros programas. Así el código queda ordenado y no se duplica.

**Módulos integrados.** Python trae muchos: `math`, `random`, `os`, `sys`, `csv`, `datetime`…

```python
import math
import random

math.sqrt(16)             # 4.0
random.randint(1, 10)     # entero aleatorio entre 1 y 10
```

**Módulo propio.** Basta con crear un archivo e importarlo desde otro que esté en la misma carpeta:

```python
# archivo: mis_funciones.py
def saludar(nombre):
    print(f"Hola, {nombre}")

def sumar(a, b):
    return a + b
```

```python
# archivo: programa_principal.py
import mis_funciones
mis_funciones.saludar("Ana")          # Hola, Ana

from mis_funciones import sumar       # solo una función
sumar(3, 5)                           # 8

import mis_funciones as mf            # con alias
mf.saludar("Luis")
```

### ¿Dónde busca Python los módulos?

1. En la carpeta del script que se ejecuta. En Spyder, en el directorio de trabajo.
2. En las rutas de `sys.path`. Con `sys.path.append(ruta)` se añade una solo mientras dura la ejecución.
3. En las carpetas de la variable de entorno `PYTHONPATH`, que es permanente.
4. En las carpetas donde está instalado Python.

### Módulos de terceros: pip

`pip` es el gestor de paquetes de Python (como `npm` en Node o `composer` en PHP). Descarga librerías del repositorio [PyPI](https://pypi.org):

```bash
pip install numpy        # instalar
pip list                 # ver los paquetes instalados
pip uninstall numpy      # desinstalar
```

```python
import numpy as np
print(np.array([1, 2, 3]))
```

## Resumen

- Los argumentos se pasan por posición o por nombre, y los que van por nombre siempre al final. `*` obliga a pasarlos por nombre; los valores por defecto los hacen opcionales.
- `*args` es una tupla de posicionales sobrantes y `**kwargs`, un diccionario de los que llevan nombre.
- Una función puede modificar las listas y diccionarios que recibe, pero no los números ni las cadenas.
- Un módulo es un `.py` que se importa con `import`, `from … import` o `import … as`. Las librerías externas se instalan con `pip`.

**[Hoja de teoría →](#python-05-funciones-modulos-teoria)** · **[Hoja de ejercicios →](#python-05-funciones-modulos-ejercicios)** · Anterior: [4 · Errores y funciones](#python-04-errores-funciones) · Siguiente: [6 · Archivos](#python-06-archivos)
