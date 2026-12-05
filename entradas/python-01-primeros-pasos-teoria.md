# Teoría · 1 · Primeros pasos y strings

## 1. Un programa es una lista de instrucciones

Python lee un script de arriba abajo y ejecuta una línea detrás de otra. Dos funciones bastan para empezar: `print()` muestra algo en pantalla e `input()` espera a que el usuario escriba y devuelve lo que ha escrito.

**Ejemplo resuelto.**

```python
nombre = input("¿Cómo te llamas? ")   # 1
saludo = "Hola, " + nombre            # 2
print(saludo)                         # 3
```

1. `input()` detiene el programa hasta que el usuario pulsa Intro. Lo escrito se guarda en `nombre`.
2. El `+` entre dos cadenas las **concatena**: pega una detrás de otra. El espacio tras la coma va dentro de la cadena; si no, saldría «Hola,Ana».
3. Solo al llegar aquí aparece algo en pantalla. Las líneas 1 y 2 trabajan «en silencio».

> **Explícalo.** ¿Qué pasaría si intercambias las líneas 2 y 3? ¿Y si borras la línea 3?

Todo lo que va detrás de `#` es un **comentario**: Python lo ignora. Sirve para explicar el *porqué* del código, no para repetir lo que ya se lee.

## 2. Una variable es una etiqueta, no una caja

En muchos lenguajes se explica la variable como una caja que contiene un valor. En Python es más exacto pensar en una **etiqueta** pegada a un objeto. McKinney lo resume así: asignar es *ligar* un nombre a un objeto.

```python
a = [1, 2, 3]
b = a            # b es otra etiqueta en el MISMO objeto
b.append(4)
print(a)         # [1, 2, 3, 4]
```

Con números y cadenas no notarás la diferencia, porque no se pueden modificar (son **inmutables**): cualquier operación crea un objeto nuevo. Con listas la diferencia es importante, y volverá en la lección 2.

Los nombres de variable empiezan por letra o `_`, distinguen mayúsculas (`edad` y `Edad` son distintas) y no pueden ser palabras reservadas (`if`, `for`, `class`…). Por convenio se escriben en minúsculas con guiones bajos: `precio_total`.

## 3. Tipos: dinámicos pero estrictos

Cada objeto tiene un **tipo**, que se consulta con `type()`:

![Árbol de los tipos de datos de Python](entradas/python-01-primeros-pasos/tipos-de-variables.png)

| Tipo | Ejemplo | Para qué |
|---|---|---|
| `int` | `42`, `-7` | contar, posiciones |
| `float` | `3.14`, `1e-3` | medir; tiene decimales y redondeo |
| `str` | `"hola"`, `'hola'` | texto |
| `bool` | `True`, `False` | resultados de comparaciones |
| `NoneType` | `None` | «no hay valor» |

Python es de **tipado dinámico**: una variable no declara su tipo y puede apuntar a un objeto de otro tipo más adelante. Pero también es de **tipado fuerte**: no convierte por su cuenta entre tipos que no encajan.

**Ejemplo resuelto.**

```python
edad_texto = input("Edad: ")     # el usuario escribe 30
print(type(edad_texto))          # <class 'str'>
edad = int(edad_texto)           # convertimos a entero
print(edad + 1)                  # 31
```

1. `input()` **siempre** devuelve un `str`, aunque el usuario escriba cifras.
2. `int()` crea un número nuevo a partir del texto. Si el texto no son cifras, falla con `ValueError` (lo resolveremos en la lección 4).
3. Ahora `edad + 1` es una suma; con `edad_texto + 1` Python habría dado error.

> **Explícalo.** `"5" + "5"` da `"55"` y `"5" * 3` da `"555"`, pero `"5" + 5` da error. ¿Qué regla explica los tres casos?

**Ojo con este error.**

```python
precio = input("Precio: ")
print(precio * 2)       # el usuario escribe 10 → muestra 1010
```

No hay mensaje de error, y por eso es peligroso: `*` con una cadena la **repite**. La solución es convertir antes: `float(input("Precio: "))`.

## 4. Operadores

| Aritméticos | Comparación | Lógicos |
|---|---|---|
| `+ - * /` | `==  !=` | `and` |
| `//` división entera | `<  <=  >  >=` | `or` |
| `%` resto (módulo) | `in` (¿está dentro?) | `not` |
| `**` potencia | | |

`/` devuelve siempre un `float` (`6 / 3` es `2.0`). `//` y `%` son pareja: `17 // 5` es `3` y `17 % 5` es `2`, porque $17 = 3 \cdot 5 + 2$.

**Ejemplo resuelto: de minutos a horas.**

```python
minutos = 135
horas = minutos // 60       # cuántas horas completas caben: 2
resto = minutos % 60        # lo que sobra: 15
print(horas, "h y", resto, "min")
```

`%` es el operador más útil de la tabla: `n % 2 == 0` dice si `n` es par, y `n % 10` da su última cifra.

> **Ahora tú.** Completa el programa para pasar segundos a minutos y segundos.
> ```python
> segundos = 500
> minutos = ___
> sobran = ___
> print(minutos, "min y", sobran, "s")      # 8 min y 20 s
> ```

**Ojo con este error.**

`=` **asigna** y `==` **compara**. `if x = 3:` es un error de sintaxis. Y con decimales, no compares con `==`: `0.1 + 0.2 == 0.3` es `False`, porque los `float` se guardan con un pequeño error de redondeo. Usa `round()` o `abs(a - b) < 1e-9`.

## 5. Cadenas: posiciones y recortes

Una cadena es una **secuencia** de caracteres. Cada carácter tiene una posición (índice) que empieza en 0, y también se puede contar desde el final con números negativos:

```text
 P   y   t   h   o   n
 0   1   2   3   4   5
-6  -5  -4  -3  -2  -1
```

`texto[i]` da un carácter; `texto[inicio:fin]` da un trozo (*slice*) que **incluye** `inicio` y **excluye** `fin`. Se puede añadir un paso: `texto[inicio:fin:paso]`.

**Ejemplo resuelto: separar un código de producto.**

```python
codigo = "ES-2026-0042"
pais = codigo[:2]        # "ES": desde el principio hasta la posición 2, sin incluirla
anio = codigo[3:7]       # "2026": posiciones 3, 4, 5 y 6
numero = codigo[-4:]     # "0042": los 4 últimos, sin contar la longitud
print(pais, anio, int(numero))   # ES 2026 42
```

1. Omitir el inicio significa «desde el principio»; omitir el fin, «hasta el final».
2. El número de caracteres de un *slice* es `fin - inicio`: `7 - 3 = 4`. Es la razón por la que el fin no se incluye.
3. Los índices negativos evitan calcular `len(codigo)`.

> **Explícalo.** ¿Por qué `codigo[::-1]` da la cadena al revés? ¿Qué significan los dos huecos vacíos?

**Ojo con este error.**

```python
nombre = "ana"
nombre[0] = "A"          # TypeError: 'str' object does not support item assignment
```

Las cadenas son **inmutables**. Para «cambiarla» se construye una nueva: `nombre = "A" + nombre[1:]` o `nombre = nombre.capitalize()`.

## 6. Métodos de las cadenas

Un **método** es una función que pertenece a un objeto y se llama con un punto: `texto.upper()`. Como las cadenas son inmutables, los métodos **devuelven una cadena nueva** y dejan la original igual.

| Método | Qué devuelve |
|---|---|
| `upper()`, `lower()`, `title()`, `capitalize()` | la cadena con otras mayúsculas |
| `strip()` | sin espacios ni saltos de línea al principio y al final |
| `replace(a, b)` | con cada `a` cambiada por `b` |
| `split(sep)` | una **lista** con los trozos |
| `sep.join(lista)` | una cadena que une los trozos con `sep` |
| `find(x)`, `count(x)` | dónde aparece `x` por primera vez (`-1` si no está) y cuántas veces |
| `startswith(x)`, `endswith(x)` | `True` o `False` |

**Ejemplo resuelto: limpiar un dato.**

En los datos reales los textos llegan sucios. Supón que un formulario devuelve `"  garcía LÓPEZ, ana "` y quieres `"Ana García López"`:

```python
crudo = "  garcía LÓPEZ, ana "
limpio = crudo.strip()                    # "garcía LÓPEZ, ana"
apellidos, nombre = limpio.split(", ")    # dos trozos en dos variables
completo = nombre + " " + apellidos       # "ana garcía LÓPEZ"
print(completo.title())                   # "Ana García López"
```

1. Primero `strip()`: si no, `nombre` sería `"ana "` con un espacio al final.
2. `split(", ")` corta por la coma **y** el espacio. Devuelve una lista de dos elementos que se reparten en dos variables (lo veremos con detalle en la lección 2).
3. `title()` se aplica al final, una sola vez, sobre el texto ya ordenado.

> **Explícalo.** Si haces `crudo.upper()` y luego `print(crudo)`, ¿qué se imprime? ¿Por qué?

> **Ahora tú.** Con `fecha = "05/12/2026"`, usa `split()` para obtener día, mes y año, y muestra `"2026-12-05"` con `join()` o con concatenación.

## 7. f-strings: texto con datos dentro

Una *f-string* lleva una `f` delante, y lo que va entre llaves se evalúa y se inserta. Tras dos puntos se indica el formato:

```python
producto, precio, unidades = "café", 3.5, 4
print(f"{unidades} x {producto} = {precio * unidades:.2f} €")   # 4 x café = 14.00 €
print(f"|{producto:>10}|{producto:<10}|{producto:^10}|")         # derecha, izquierda, centro
print(f"{0.1234:.1%}")                                         # 12.3%
```

| Formato | Significado |
|---|---|
| `:.2f` | 2 decimales |
| `:>10`, `:<10`, `:^10` | ocupar 10 caracteres, alineado a la derecha, a la izquierda o al centro |
| `:10.3f` | 10 caracteres con 3 decimales |
| `:,` | separador de miles |
| `:.1%` | porcentaje con 1 decimal |

Las *f-strings* sustituyen con ventaja a concatenar con `+`: no hace falta convertir los números con `str()` y el resultado se lee como la frase final.

**Ojo con este error.**

```python
total = 14
print("Total: " + total)        # TypeError: can only concatenate str (not "int") to str
```

Es el tipado fuerte de nuevo. Arréglalo con `"Total: " + str(total)` o, mejor, `f"Total: {total}"`.

## Comprueba lo que sabes

Responde sin ejecutar nada y después compruébalo en Python.

1. ¿Qué tipo tiene `7 / 7`? ¿Y `7 // 7`?
2. ¿Qué imprime `"Python"[1:4]`?
3. ¿Por qué `input()` necesita casi siempre un `int()` o `float()` alrededor?
4. Tras `s = "hola"` y `s.upper()`, ¿cuánto vale `s`?
5. Escribe una *f-string* que muestre `pi = 3.142` a partir de `pi = 3.14159`.

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 2.3 «Python Language Basics»: semántica del lenguaje, tipos escalares y cadenas. Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-basics.html).
- [Tutorial oficial de Python, cap. 3](https://docs.python.org/es/3/tutorial/introduction.html): números y cadenas, en español.
