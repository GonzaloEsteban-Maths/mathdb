<!-- etiquetas: programación, funciones, programación funcional -->

# 7 · Generadores, lambda, map, filter y decoradores

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Funciones que van un paso más allá: **generadores**, que producen valores a demanda sin llenar la memoria; **comprensiones de listas**, **`lambda`**, **`map`** y **`filter`**, para transformar y filtrar colecciones en una línea; y **decoradores**, funciones que envuelven a otras para añadirles comportamiento. Sesión de **2-3 horas**.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-07-funcional-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-07-funcional/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-07-funcional-ejercicios) | El generador del Quijote, edades erróneas y decoradores |
| [Ejercicios (PDF)](entradas/python-07-funcional/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## Generadores

Una función normal calcula todo y lo devuelve de golpe con `return`. Un **generador** va **cediendo** valores de uno en uno con `yield`: al ceder un valor se detiene, y no sigue hasta que se le pide el siguiente.

```python
import time

def es_primo(numero):
    if numero < 2:
        return False
    for factor in range(2, int(numero**0.5) + 1):
        if numero % factor == 0:
            return False
    return True

def primos(n, m):
    for numero in range(n, m + 1):
        time.sleep(1)            # simulamos un cálculo lento
        if es_primo(numero):
            yield numero         # cede el valor y se detiene aquí
```

Llamar a `primos(0, 20)` no calcula nada todavía: devuelve un **objeto generador**. Los valores se piden con `next()` o con un bucle:

```python
generador = primos(0, 20)
next(generador)        # 2
next(generador)        # 3

for p in generador:    # sigue donde se quedó: 5, 7, 11, 13, 17, 19
    print(p)
```

Un generador recuerda dónde se quedó. Cuando se agota, ya no da más valores: para empezar de nuevo hay que crear otro.

**¿Por qué usarlos?** Como solo hay un valor en memoria cada vez, se pueden recorrer secuencias de millones de elementos, o un archivo enorme línea a línea, sin guardarlas enteras. `list(generador)` vuelca todos los valores a una lista, pero entonces hay que esperar a que se calculen todos y ocupan memoria: se pierde la ventaja.

**Iteradores.** `iter(lista)` convierte cualquier iterable en un iterador que se consume con `next()`. No genera valores, solo los sirve, pero se comporta igual: los valores se piden a demanda.

## Comprensión de listas

Construye una lista a partir de otra secuencia en una sola línea, aplicando una expresión a cada elemento y, si se quiere, una condición:

```python
cuadrados = [x**2 for x in range(10)]               # [0, 1, 4, 9, …, 81]
cuadrados_pares = [x**2 for x in range(10) if x % 2 == 0] # [0, 4, 16, 36, 64]
```

Equivale a un `for` con `append`, pero se lee mejor:

```python
cuadrados_pares = []
for x in range(10):
    if x % 2 == 0:
        cuadrados_pares.append(x**2)
```

Con paréntesis en lugar de corchetes se obtiene una **expresión generadora**, que no crea la lista: `(x**2 for x in range(10))`.

## lambda

Una función anónima de **una sola expresión**, que se devuelve sin escribir `return`. Admite cualquier número de parámetros y se usa donde haga falta una función corta:

```python
doble = lambda num: num * 2
suma = lambda x, y: x + y

doble(4)       # 8
suma(2, 3)     # 5
```

## map

`map(funcion, iterable)` aplica la función a **cada elemento** y devuelve un iterador con los resultados. Como un generador, sus valores se piden con `next()` o se vuelcan con `list()`:

```python
import random

lista_num = list(range(10))
random.shuffle(lista_num)          # desordenada

def duplica(numero):
    return numero * 2

list(map(duplica, lista_num))              # con una función definida
list(map(lambda n: n * 2, lista_num))      # con lambda
list(map(lambda x, y: x + y, [1, 2], [10, 20]))   # [11, 22]: varios iterables
```

## filter

Igual que `map`, pero con una función que devuelve `True` o `False`. Se queda solo con los elementos que dan `True`:

```python
list(filter(lambda n: n % 2 == 0, lista_num))     # solo los pares
```

| Herramienta | Entrada | Salida |
|---|---|---|
| `map(f, it)` | n elementos | n elementos transformados |
| `filter(f, it)` | n elementos | los elementos para los que `f` da `True` |
| `[expr for x in it if cond]` | n elementos | transforma y filtra a la vez |

## Decoradores

Un **decorador** es una función que **recibe otra función** y devuelve una función nueva que la envuelve: le añade algo antes o después sin tocar su código.

```python
def decorador(funcion_a_decorar):
    def funcion_decorada(parametro1, parametro2):
        # … tratar las entradas …
        resultado = funcion_a_decorar(parametro1, parametro2)
        # … tratar la salida …
        return resultado
    return funcion_decorada
```

Un ejemplo útil: controlar las entradas de una división para que no falle con un divisor 0.

```python
def comprueba_entradas(func):
    def comprobacion(x, y):
        if y == 0:
            return "La entrada de datos no es correcta"
        return func(x, y)
    return comprobacion

@comprueba_entradas   # equivale a: division = comprueba_entradas(division)
def division(x, y):
    return x / y

division(8, 2)    # 4.0
division(1, 0)    # 'La entrada de datos no es correcta'
```

La notación `@decorador` aplica el decorador sin cambiar el nombre de la función. El mismo decorador se puede reutilizar con cualquier otra función que tenga esos parámetros. Así, la función principal se ocupa solo de su cálculo y el decorador, de comprobar entradas o salidas.

Más adelante encontrarás decoradores en muchas librerías: `@property` en la [lección 8](#python-08-poo), `@app.route` en Flask, `@pytest.fixture` en pruebas…

## Resumen

- `yield` convierte una función en generador: entrega los valores a demanda y ahorra memoria.
- La comprensión de listas transforma y filtra en una línea.
- `lambda` crea funciones de una sola expresión; `map` transforma cada elemento y `filter` se queda con los que cumplen una condición.
- Un decorador recibe una función y devuelve otra que la envuelve; `@nombre` lo aplica.

**[Hoja de teoría →](#python-07-funcional-teoria)** · **[Hoja de ejercicios →](#python-07-funcional-ejercicios)** · Anterior: [6 · Archivos](#python-06-archivos) · Siguiente: [8 · POO y repaso](#python-08-poo)
