# Teoría · 7 · Generadores, lambda, map, filter y decoradores

## 1. Comprensiones de listas

Una **comprensión** construye una lista nueva a partir de otra secuencia en una sola expresión. Sustituye al patrón «lista vacía + `for` + `append`», que has escrito muchas veces:

```python
cuadrados = []
for x in range(10):
    if x % 2 == 0:
        cuadrados.append(x ** 2)

cuadrados = [x ** 2 for x in range(10) if x % 2 == 0]   # lo mismo: [0, 4, 16, 36, 64]
```

Se lee casi en lenguaje natural: «`x ** 2` **para cada** `x` en `range(10)` **si** `x` es par». La forma general es

```text
[expresión  for elemento in secuencia  if condición]
```

y el `if` es opcional. Con llaves se obtienen conjuntos y diccionarios:

```python
palabras = ["sol", "luna", "sol", "mar"]
{len(p) for p in palabras}                # conjunto: {3, 4}
{p: len(p) for p in palabras}             # diccionario: {'sol': 3, 'luna': 4, 'mar': 3}
```

**Ejemplo resuelto: limpiar una columna.**

```python
precios_txt = [" 12,5 ", "8", "", "3,20", "n/d"]
precios = [float(p.strip().replace(",", "."))           # 3
           for p in precios_txt                          # 1
           if p.strip().replace(",", "").isdigit()]      # 2
print(precios)                                           # [12.5, 8.0, 3.2]
```

1. Se recorre la lista original; no se modifica.
2. El filtro se aplica **antes** de la transformación: así `""` y `"n/d"` no llegan a `float()`, que fallaría.
3. La expresión transforma cada valor que pasa el filtro: quita espacios, cambia la coma decimal por punto y convierte.

> **Explícalo.** ¿Por qué el filtro quita la coma con `replace(",", "")` y la transformación la cambia por un punto?

**Ojo con este error: comprensiones ilegibles.** McKinney avisa de que se pueden anidar, pero que más de dos o tres niveles perjudican la lectura. Si una comprensión no cabe en una línea o hay que leerla dos veces, un `for` normal es mejor código.

## 2. lambda: funciones de una línea

`lambda` crea una función pequeña sin nombre. Su cuerpo es **una sola expresión**, que se devuelve sin escribir `return`:

```python
doble = lambda x: x * 2          # equivale a def doble(x): return x * 2
```

No tiene sentido guardar una `lambda` en una variable: para eso está `def`. Se usa cuando una función necesita **otra función como argumento** y esa función es tan corta que no merece nombre. El caso más habitual es el `key` de `sorted`, `min` y `max`:

**Ejemplo resuelto: ordenar registros.**

```python
alumnos = [("Ana", 8.5), ("Luis", 6.0), ("Eva", 9.2)]

sorted(alumnos)                                  # 1 por nombre: Ana, Eva, Luis
sorted(alumnos, key=lambda a: a[1])              # 2 por nota: Luis, Ana, Eva
sorted(alumnos, key=lambda a: a[1], reverse=True)
max(alumnos, key=lambda a: a[1])                 # 3 ('Eva', 9.2)
```

1. Las tuplas se ordenan por su primer elemento, y en caso de empate, por el segundo.
2. `key` recibe una función que se aplica a cada elemento; se ordena por lo que **devuelve**. Aquí, la nota.
3. El mismo `key` sirve para buscar el máximo o el mínimo por un criterio.

> **Ahora tú.** Ordena `["Bilbao", "Ea", "Getxo", "Ondarroa"]` por longitud, de la más corta a la más larga. ¿Qué pasa con las que tienen la misma longitud?

## 3. map y filter

- `map(funcion, secuencia)` aplica la función a cada elemento.
- `filter(funcion, secuencia)` se queda con los elementos para los que la función devuelve verdadero.

```python
precios = [10, 25, 40]
con_iva = list(map(lambda p: p * 1.21, precios))
caros = list(filter(lambda p: p > 20, precios))   # [25, 40]
```

Las dos devuelven un objeto **perezoso**: no calculan nada hasta que se recorre. Por eso se envuelven en `list()` para ver el resultado. En Python moderno, una comprensión suele ser más clara: `[p * 1.21 for p in precios]` y `[p for p in precios if p > 20]`. Conviene conocer `map` y `filter` porque aparecen en mucho código y en otras herramientas, como PySpark.

## 4. Generadores

Una función normal calcula todos sus resultados, los guarda y los devuelve de golpe. Un **generador** los produce **de uno en uno, cuando se le piden**. Se escribe como una función, pero con `yield` en lugar de `return`.

**Ejemplo resuelto: leer un archivo enorme por bloques.**

```python
def lineas_con(ruta, texto):
    with open(ruta, encoding="utf-8") as f:
        for linea in f:
            if texto in linea:
                yield linea.strip()        # 1

busqueda = lineas_con("quijote.txt", "Rocinante")   # 2
print(next(busqueda))                                # 3
for linea in busqueda:                               # 4
    print(linea)
```

1. `yield` entrega un valor y **pausa** la función, que conserva su estado (en qué línea iba, el archivo abierto).
2. Llamar a la función no ejecuta nada todavía: devuelve un objeto generador.
3. `next()` pide un valor: la función avanza hasta el siguiente `yield`.
4. El `for` sigue **desde donde se quedó** y pide valores hasta que el generador se agota.

Lo importante: en memoria solo hay una línea cada vez. Un generador puede recorrer un archivo de 50 GB o incluso una secuencia infinita.

> **Explícalo.** Si después del `for` vuelves a hacer `for linea in busqueda: print(linea)`, ¿qué se imprime? ¿Por qué?

**Expresiones generadoras.** Una comprensión con paréntesis en lugar de corchetes crea un generador. Es la forma eficiente de pasar datos a `sum`, `max` o `any`:

```python
sum(x ** 2 for x in range(1_000_000))     # no construye una lista de un millón
```

**Ojo con este error.** Un generador solo se recorre **una vez**. Si necesitas los datos varias veces, guárdalos: `datos = list(generador)`.

## 5. Decoradores

Un **decorador** es una función que recibe una función y devuelve otra que la **envuelve**, añadiéndole algo antes o después. Se aplica con `@` encima de `def`. Es posible porque las funciones son objetos (lección 5).

**Ejemplo resuelto: medir cuánto tarda una función.**

```python
import time

def cronometrar(funcion):                       # 1
    def envoltura(*args, **kwargs):             # 2
        inicio = time.perf_counter()
        resultado = funcion(*args, **kwargs)    # 3
        fin = time.perf_counter()
        print(f"{funcion.__name__}: {fin - inicio:.4f} s")
        return resultado                        # 4
    return envoltura                            # 5

@cronometrar                                    # 6
def suma_cuadrados(n):
    return sum(x ** 2 for x in range(n))

suma_cuadrados(1_000_000)
```

1. El decorador recibe la función original.
2. Define dentro una función nueva. `*args, **kwargs` le permite aceptar cualquier combinación de argumentos y pasarlos tal cual.
3. Llama a la función original en medio de lo que añade.
4. Devuelve el resultado original: si no, la función decorada devolvería `None`.
5. Devuelve la envoltura **sin llamarla**: sin paréntesis.
6. `@cronometrar` equivale a escribir `suma_cuadrados = cronometrar(suma_cuadrados)` después del `def`.

Los decoradores aparecen mucho en librerías: `@property` en la lección 8, `@app.route` en Flask, `@pytest.fixture` en las pruebas.

## Comprueba lo que sabes

1. Reescribe como comprensión: `r = []`, `for p in palabras: if len(p) > 3: r.append(p.upper())`.
2. ¿Qué devuelve `sorted(["b", "A", "c"], key=str.lower)`?
3. ¿Qué diferencia hay entre `[x for x in datos]` y `(x for x in datos)`?
4. ¿Qué hace `yield` que no hace `return`?
5. ¿Qué pasa si la envoltura de un decorador olvida el `return resultado`?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 3.1 «List, Set, and Dictionary Comprehensions» y apartado 3.2 «Anonymous (Lambda) Functions» y «Generators», que incluye `itertools`. Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-builtin.html).
- [Tutorial oficial de Python, cap. 5.1.3](https://docs.python.org/es/3/tutorial/datastructures.html#list-comprehensions): comprensiones de listas, en español. [Glosario: decorador](https://docs.python.org/es/3/glossary.html#term-decorator).
