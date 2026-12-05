<!-- etiquetas: programación, tipos de datos, cadenas de texto -->

# 1 · Primeros pasos y strings

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Primera sesión del curso de introducción a Python (unas **2-3 horas**). Veremos qué es una variable, los tipos básicos, los operadores y las funciones integradas, y después cómo se trabaja con texto: índices, *slicing*, métodos y formateo con *f-strings*.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-01-primeros-pasos-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-01-primeros-pasos/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-01-primeros-pasos-ejercicios) | 18 ejercicios: tipos, operadores, conversión y cadenas |
| [Ejercicios (PDF)](entradas/python-01-primeros-pasos/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## ¿Qué es Python?

Python es un lenguaje **interpretado y de alto nivel**, multiplataforma y multipropósito. Se usa en ciencia y análisis de datos, inteligencia artificial y *machine learning*, y también en desarrollo web y de aplicaciones. Tiene muchísimas bibliotecas que simplifican tareas complejas y favorece el código legible y el desarrollo rápido.

## Variables y tipos de datos

Una **variable** es un espacio en memoria que guarda un valor y le pone nombre. En Python no se declara el tipo: lo decide el valor que se asigna.

```python
edad = 25            # int: número entero
pi = 3.1416          # float: número decimal
nombre = "Juan"      # str: cadena de texto
es_mayor = True      # bool: verdadero o falso

print(type(edad))    # <class 'int'>
```

![Árbol de los tipos de variables: primitivas (int, float, str, bool) y no primitivas (list, tuple, set, dict)](entradas/python-01-primeros-pasos/tipos-de-variables.png)

*Tipos de variables en Python. Diapositiva de «01 - Introduccion».*

| | Primitivas | No primitivas (objetos) |
|---|---|---|
| Tipos | `int`, `float`, `bool`, `str` | `list`, `tuple`, `set`, `dict`… |
| Contenido | Un único valor | Varios valores |
| ¿Se modifican? | No: son inmutables | Depende del tipo |
| En memoria | Valor directo | Referencia |

**Inmutable no quiere decir que la variable no cambie.** Si a una variable `int` le asignas otro valor, no se modifica el número: la variable pasa a apuntar a un valor nuevo (reasignación).

### Conversión de tipos (casting)

`input()` siempre devuelve texto. Para operar con números hay que convertirlo con `int()`, `float()` o `str()`:

```python
edad = input("Introduce tu edad: ")
print(edad * 2)      # "2020": repite el texto

edad = int(edad)
print(edad * 2)      # 40
```

## Operadores

Son símbolos que operan sobre valores o variables. Sirven para calcular, comparar, combinar condiciones y asignar.

| Tipo | Operadores | Ejemplo |
|---|---|---|
| Aritméticos | `+` `-` `*` `/` `//` (división entera) `%` (resto) `**` (potencia) | `10 // 3` → `3`, `10 % 3` → `1` |
| Asignación | `=` `+=` `-=` `*=` `/=` | `x += 1` equivale a `x = x + 1` |
| Comparación | `==` `!=` `>` `<` `>=` `<=` | `5 == 5` → `True` |
| Lógicos | `and` `or` `not` | `True and False` → `False` |
| Identidad | `is` `is not` | ¿son el mismo objeto? |
| Pertenencia | `in` `not in` | `3 in [1, 2, 3]` → `True` |

```python
a, b = 10, 3
print(a / b)     # 3.3333333333333335
print(a // b)    # 3
print(a % b)     # 1
print(a ** b)    # 1000
print(0.1 + 0.2) # 0.30000000000000004: los decimales no son exactos
```

## Comentarios y funciones integradas

Los **comentarios** documentan el código y Python no los ejecuta:

```python
# Comentario de una línea

"""
Comentario de varias líneas: sirve para
explicar bloques más largos.
"""
```

Funciones integradas que se usan sin importar nada:

| Función | Qué hace |
|---|---|
| `print()` | Muestra un mensaje o un valor en la consola |
| `type()` | Devuelve el tipo de un valor |
| `len()` | Devuelve la longitud de una colección o cadena |
| `input()` | Pide un dato al usuario (siempre como texto) |
| `int()`, `float()`, `str()` | Convierten entre tipos |

## Cadenas de texto (strings)

Una cadena es una **secuencia de caracteres** de tipo `str`. Se escribe entre comillas simples, dobles o triples (para varias líneas).

```python
nombre = "Lucía"
apellido = 'Martínez'
completo = nombre + " " + apellido   # concatenar con +
grito = "¡Cuidado! " * 3             # repetir con *
```

### Índices y slicing

Cada carácter tiene una posición que **empieza en 0**. Los índices negativos cuentan desde el final. Con `[inicio:fin:paso]` se extrae una subcadena. El índice `fin` no se incluye.

```python
frase = "Aprender Python es divertido"
frase[0]       # 'A'
frase[-1]      # 'o'
frase[0:8]     # 'Aprender'
frase[9:]      # 'Python es divertido'
frase[0:8:2]   # 'Arne' (uno de cada dos)
frase[::-1]    # la frase al revés
len(frase)     # 28
```

### Métodos útiles

Las cadenas son inmutables: los métodos **devuelven una cadena nueva** y no cambian la original.

| Método | Qué hace |
|---|---|
| `lower()`, `upper()`, `title()` | Minúsculas, mayúsculas, inicial de cada palabra en mayúscula |
| `strip()` | Quita los espacios del principio y del final |
| `replace(a, b)` | Sustituye `a` por `b` |
| `count(sub)` | Cuenta cuántas veces aparece `sub` |
| `find(sub)` | Posición de la primera aparición, o `-1` si no está |
| `startswith()`, `endswith()` | ¿Empieza o termina por…? |
| `split(sep)` | Divide en una lista (por defecto, por espacios) |

```python
texto = "Python es genial. Me encanta Python"
texto.count("Python")         # 2
texto.find("genial")          # 10
"a,b,c".split(",")            # ['a', 'b', 'c']
"El método split es útil".split(" ", 2) # ['El', 'método', 'split es útil']
```

### Formateo de cadenas

Las **f-strings** insertan valores dentro del texto con `{}`. Tras `:` se indica el formato.

```python
nombre, edad, pi = "Carlos", 25, 3.14159

print(f"Me llamo {nombre} y tengo {edad} años.")
print("Me llamo {} y tengo {} años.".format(nombre, edad))

print(f"{pi:.2f}")      # '3.14'  (2 decimales)
print(f"|{pi:>10.2f}|") # '|      3.14|'  derecha en 10 caracteres
print(f"|{pi:<10.2f}|") # '|3.14      |'  izquierda
print(f"|{pi:^10.2f}|") # '|   3.14   |'  centrado
```

## Resumen

- Las variables no declaran tipo; `type()` lo consulta y `int()`, `float()` y `str()` lo convierten.
- `/` siempre da `float`; `//` y `%` dan el cociente y el resto de la división entera.
- Las cadenas se indexan desde 0, se trocean con `[inicio:fin:paso]` y sus métodos devuelven cadenas nuevas.
- Para mostrar resultados, las *f-strings* son lo más cómodo: `f"{valor:.2f}"`.

**[Hoja de teoría →](#python-01-primeros-pasos-teoria)** · **[Hoja de ejercicios →](#python-01-primeros-pasos-ejercicios)** · Siguiente lección: [2 · Estructuras de datos](#python-02-estructuras-datos)
