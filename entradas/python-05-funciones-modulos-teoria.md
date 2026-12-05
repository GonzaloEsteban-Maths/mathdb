# Teoría · 5 · Funciones II y módulos

## 1. Formas de pasar los argumentos

Hay dos formas de dar valor a los parámetros al llamar a una función:

- **Por posición**: el primer argumento va al primer parámetro, el segundo al segundo…
- **Por nombre** (*keyword*): `parametro=valor`, en cualquier orden.

Se pueden mezclar, pero los argumentos por posición van siempre **antes**. McKinney recomienda los argumentos por nombre para todo lo que sea opcional: la llamada se explica sola.

Un parámetro puede tener un **valor por defecto**, que se usa si no se le da otro:

**Ejemplo resuelto: precio final.**

```python
def precio_final(base, iva=21, descuento=0):       # 1
    con_iva = base * (1 + iva / 100)
    return round(con_iva - descuento, 2)

precio_final(100)                       # 121.0     2
precio_final(100, 10)                   # 110.0
precio_final(100, descuento=5)          # 116.0     3
precio_final(descuento=5, base=100)     # 116.0
```

1. Los parámetros con valor por defecto van **después** de los obligatorios.
2. Solo con `base`: se usan `iva=21` y `descuento=0`.
3. Para dar `descuento` sin repetir el `iva`, se nombra. Por posición habría que escribir `precio_final(100, 21, 5)`, y quien lo lea no sabría qué es cada número.

> **Explícalo.** ¿Qué calcula `precio_final(100, 5)`? ¿Es lo que esperaría alguien que pensara que el 5 es el descuento?

**Obligar a usar el nombre.** Un `*` en la cabecera hace que lo que va detrás solo se pueda pasar por nombre. Evita el error de la pregunta anterior:

```python
def precio_final(base, *, iva=21, descuento=0): ...
precio_final(100, 5)     # TypeError: takes 1 positional argument but 2 were given
```

**Número variable de argumentos.** `*args` recoge los argumentos por posición sobrantes en una **tupla**, y `**kwargs` los argumentos por nombre en un **diccionario**:

```python
def media(*numeros):
    return sum(numeros) / len(numeros)

media(4, 8)          # 6.0
media(1, 2, 3, 4)    # 2.5
```

## 2. ¿Cambia o no cambia lo que recibe una función?

Al llamar a una función, el parámetro pasa a ser **otra etiqueta del mismo objeto** que el argumento (lección 1). La consecuencia depende de si el objeto se puede modificar:

**Ejemplo resuelto.**

```python
def incrementar(n):
    n = n + 1              # 1

def agregar(lista):
    lista.append(99)       # 2

def reemplazar(lista):
    lista = [0]            # 3

x, datos = 5, [1, 2]
incrementar(x); agregar(datos); reemplazar(datos)
print(x, datos)            # 5 [1, 2, 99]
```

1. `n + 1` crea un número **nuevo** y la etiqueta local `n` pasa a él. La `x` de fuera sigue en el 5.
2. `append` **modifica** la lista: como `lista` y `datos` son la misma, el cambio se ve fuera.
3. Asignar mueve la etiqueta local a una lista nueva; `datos` no se entera.

La regla: **modificar** un objeto mutable se ve fuera; **reasignar** el parámetro, no. Si no quieres tocar la lista original, trabaja con una copia: `lista = lista.copy()`.

**Ojo con este error: listas como valor por defecto.**

```python
def anotar(tarea, lista=[]):
    lista.append(tarea)
    return lista

anotar("a")    # ['a']
anotar("b")    # ['a', 'b']  ← ¡la misma lista!
```

El valor por defecto se crea **una vez**, al definir la función. Lo correcto es `lista=None` y, dentro, `if lista is None: lista = []`.

## 3. Las funciones también son objetos

Una función se puede guardar en una variable, meter en una lista o pasar a otra función. McKinney lo usa para limpiar datos con una lista de operaciones:

```python
import re

def quitar_signos(texto):
    return re.sub("[!#?]", "", texto)

operaciones = [str.strip, quitar_signos, str.title]

def limpiar(cadenas, ops):
    resultado = []
    for texto in cadenas:
        for op in ops:
            texto = op(texto)
        resultado.append(texto)
    return resultado

limpiar(["  bilbao!", "Getxo ", "barakaldo??"], operaciones)
# ['Bilbao', 'Getxo', 'Barakaldo']
```

Para añadir un paso de limpieza no hace falta tocar `limpiar`: basta con añadir una función a la lista. Es la idea de la que salen `map`, `filter` y los decoradores de la lección 7.

## 4. Recursividad

Una función **recursiva** se llama a sí misma con un problema más pequeño. Tiene siempre dos partes:

- el **caso base**, que se resuelve directamente y detiene la recursión;
- el **caso recursivo**, que reduce el problema y se llama de nuevo.

**Ejemplo resuelto: factorial.** $n! = n \cdot (n-1)!$ y $0! = 1$.

```python
def factorial(n):
    if n == 0:                     # caso base
        return 1
    return n * factorial(n - 1)    # caso recursivo: n - 1 está más cerca de 0
```

`factorial(3)` → `3 * factorial(2)` → `3 * 2 * factorial(1)` → `3 * 2 * 1 * factorial(0)` → `3 * 2 * 1 * 1` = 6.

> **Explícalo.** ¿Qué pasa con `factorial(-1)`? ¿Qué cambiarías para evitarlo?

> **Ahora tú.** Completa una función recursiva que cuente las cifras de un entero positivo: `cifras(4071)` debe devolver 4.
> ```python
> def cifras(n):
>     if n < 10:
>         return ___
>     return 1 + cifras(___)
> ```

En Python la recursión tiene un límite (unas 1000 llamadas). Para recorrer listas largas se usa un bucle; la recursión brilla con estructuras anidadas, como carpetas dentro de carpetas.

## 5. Módulos

Un **módulo** es un archivo `.py` con funciones y variables que se pueden usar desde otro archivo. Sirve para ordenar el código y reutilizarlo.

```text
proyecto/
├── geometria.py      # def area_circulo(r): ...
└── principal.py      # import geometria
```

| Forma | Cómo se usa | Cuándo |
|---|---|---|
| `import geometria` | `geometria.area_circulo(2)` | lo más claro: se ve de dónde viene cada función |
| `import geometria as geo` | `geo.area_circulo(2)` | nombres largos; convenios como `import pandas as pd` |
| `from geometria import area_circulo` | `area_circulo(2)` | una o dos funciones muy usadas |
| `from geometria import *` | | **evitar**: no se sabe qué nombres entran |

**El bloque `if __name__ == "__main__":`.** Al importar un módulo, Python ejecuta todo su código. Para que las pruebas de un módulo no se ejecuten al importarlo, se ponen dentro de este bloque, que solo se ejecuta cuando el archivo se lanza directamente:

```python
# geometria.py
from math import pi

def area_circulo(r):
    return pi * r ** 2

if __name__ == "__main__":
    print(area_circulo(1))      # prueba rápida; no sale al importar
```

**La biblioteca estándar.** Python incluye cientos de módulos listos para importar: `math`, `random`, `datetime`, `os`, `csv`, `json`, `statistics`… Antes de programar algo, conviene buscar si ya existe.

**Ojo con este error.** Si llamas a tu archivo `random.py`, `import random` importará **tu** archivo en lugar del módulo estándar, y `random.randint` dará `AttributeError`. No pongas a tus scripts nombres de módulos existentes.

## Comprueba lo que sabes

1. ¿Es válida la llamada `precio_final(descuento=5, 100)`? ¿Por qué?
2. ¿Qué tipo tiene `numeros` dentro de `def f(*numeros)`?
3. Una función recibe una lista y hace `lista.sort()`. ¿Queda ordenada la lista original?
4. ¿Qué dos partes tiene siempre una función recursiva?
5. ¿Para qué sirve `if __name__ == "__main__":`?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 2.3, «Function and object method calls», «Variables and argument passing» e «Imports»; apartado 3.2, «Functions Are Objects». Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-builtin.html).
- [Tutorial oficial de Python, cap. 4.8 y cap. 6](https://docs.python.org/es/3/tutorial/modules.html): más sobre funciones y módulos, en español.
