# Teoría · 2 · Estructuras de datos

## 1. Cuatro estructuras, cuatro preguntas

Una estructura de datos guarda **varios** valores bajo un mismo nombre. Python trae cuatro, y la forma más rápida de elegir es hacerse estas preguntas:

| Si necesitas… | Usa | Se escribe | ¿Ordenada? | ¿Modificable? | ¿Repetidos? |
|---|---|---|---|---|---|
| una secuencia que crece o cambia | **lista** | `[1, 2, 2]` | sí | sí | sí |
| un registro fijo (coordenadas, una fila) | **tupla** | `(40.4, -3.7)` | sí | no | sí |
| buscar un valor por un nombre | **diccionario** | `{"ana": 9}` | por orden de inserción | sí | claves no |
| saber si algo está, sin repetidos | **conjunto** | `{1, 2}` | no | sí | no |

Las listas y tuplas se consultan **por posición** (`x[0]`); los diccionarios, **por clave** (`d["ana"]`); los conjuntos no se consultan, se preguntan: `3 in s`.

## 2. Listas

Una lista es una secuencia modificable. Todo lo que sabes de posiciones y *slicing* en cadenas funciona igual, con una diferencia: ahora **sí** puedes cambiar un elemento.

| Operación | Qué hace |
|---|---|
| `l.append(x)` | añade `x` al final |
| `l.insert(i, x)` | inserta `x` en la posición `i` |
| `l.pop()`, `l.pop(i)` | quita y **devuelve** el último, o el de la posición `i` |
| `l.remove(x)` | quita la primera aparición de `x` |
| `l.sort()`, `sorted(l)` | ordena la lista; `sorted` devuelve una lista **nueva** |
| `l.index(x)`, `l.count(x)` | posición de `x`, cuántas veces aparece |
| `len(l)`, `x in l` | longitud; ¿está `x`? |

**Ejemplo resuelto: una cola de pedidos.**

```python
pedidos = ["mesa 3", "mesa 1"]
pedidos.append("mesa 7")        # llega un pedido nuevo: va al final
pedidos.insert(0, "urgente")    # uno urgente pasa delante
servido = pedidos.pop(0)        # se sirve el primero y se quita de la cola
print(servido, pedidos)         # urgente ['mesa 3', 'mesa 1', 'mesa 7']
```

1. `append` es la operación más habitual: añadir al final es rápido.
2. `insert(0, …)` desplaza todos los demás una posición. Con listas enormes es lento, pero aquí no importa.
3. `pop(0)` hace dos cosas: devuelve el elemento **y** lo quita. Por eso lo guardamos en `servido`.

> **Explícalo.** ¿Qué diferencia hay entre `pedidos.remove("mesa 1")` y `pedidos.pop(1)`? ¿Cuándo usarías cada uno?

**Ojo con este error.**

```python
numeros = [3, 1, 2]
ordenados = numeros.sort()
print(ordenados)        # None
```

Los métodos que **modifican** la lista (`sort`, `append`, `reverse`…) no devuelven nada (`None`). O bien `numeros.sort()` y usas `numeros`, o bien `ordenados = sorted(numeros)`.

## 3. Copias y referencias

En la lección 1 viste que una variable es una etiqueta. Con estructuras modificables esto tiene consecuencias:

```python
original = [1, 2, 3]
alias = original          # otra etiqueta, MISMA lista
copia = original.copy()   # una lista NUEVA con los mismos elementos
alias.append(4)
print(original)           # [1, 2, 3, 4]  ← ha cambiado
print(copia)              # [1, 2, 3]     ← no
```

`copy()` (o `list(original)`, u `original[:]`) hace una copia **superficial**: crea una lista nueva, pero si dentro hay otras listas, las comparte. Para copiar también las de dentro: `import copy` y `copy.deepcopy(original)`.

> **Explícalo.** Con `m = [[1, 2], [3, 4]]` y `c = m.copy()`, ¿qué cambia en `m` si haces `c[0].append(9)`? ¿Y si haces `c.append([5])`? Dibuja las etiquetas y las listas antes de responder.

## 4. Tuplas y desempaquetado

Una tupla es como una lista que no se puede modificar. Se usa para datos que van juntos y no deben cambiar: unas coordenadas, una fecha, una fila de una tabla. Como no cambian, Python puede usarlas como clave de un diccionario; las listas, no.

Su uso más práctico es el **desempaquetado**: repartir los elementos de una secuencia en varias variables a la vez.

**Ejemplo resuelto.**

```python
punto = (40.42, -3.70)
lat, lon = punto                  # lat = 40.42, lon = -3.70

a, b = 1, 2
a, b = b, a                       # intercambio sin variable auxiliar

primero, *resto = [10, 20, 30, 40]
print(primero, resto)             # 10 [20, 30, 40]
```

1. A la izquierda tiene que haber tantas variables como elementos; si no, `ValueError`.
2. `a, b = b, a` primero construye la tupla `(b, a)` con los valores antiguos y después la reparte. Por eso no se pierde ningún valor.
3. El asterisco recoge «todo lo que sobra» en una lista.

**Ojo con este error.** `(5)` no es una tupla, es el número 5 entre paréntesis. La tupla de un elemento lleva coma: `(5,)`.

## 5. Diccionarios

Un diccionario asocia **claves** a **valores**. Es la estructura más importante para datos: un registro JSON, una fila con nombres de columna o un contador son diccionarios.

| Operación | Qué hace |
|---|---|
| `d[clave]` | valor de la clave; `KeyError` si no existe |
| `d.get(clave, defecto)` | valor, o `defecto` si no existe |
| `d[clave] = valor` | añade o sustituye |
| `del d[clave]`, `d.pop(clave)` | borra |
| `d.keys()`, `d.values()`, `d.items()` | las claves, los valores, los pares |
| `clave in d` | ¿existe la clave? (busca en las claves, no en los valores) |

Las claves tienen que ser inmutables (números, cadenas, tuplas): McKinney lo explica con la idea de que sean *hashables*.

**Ejemplo resuelto: contar votos.**

```python
votos = ["sí", "no", "sí", "abs", "sí"]
recuento = {}
for v in votos:                              # el for se ve en la lección 3
    recuento[v] = recuento.get(v, 0) + 1
print(recuento)                              # {'sí': 3, 'no': 1, 'abs': 1}
```

1. Se empieza con un diccionario vacío: todavía no sabemos qué opciones habrá.
2. `recuento.get(v, 0)` devuelve cuántos votos lleva `v`, o 0 si es la primera vez que aparece. Con `recuento[v]` daría `KeyError` la primera vez.
3. Se suma 1 y se guarda en la misma clave: la línea sirve tanto para crear como para actualizar.

> **Ahora tú.** Completa el programa para contar cuántas veces aparece cada letra de `"banana"`.
> ```python
> letras = {}
> for c in "banana":
>     letras[c] = ___
> print(letras)          # {'b': 1, 'a': 3, 'n': 2}
> ```

## 6. Conjuntos

Un conjunto guarda valores **sin repetir y sin orden**. Sirve para dos cosas: quitar duplicados y comparar grupos.

```python
python = {"ana", "luis", "eva"}
sql = {"eva", "marta"}

python | sql        # unión: están en alguno
python & sql        # intersección: están en los dos → {'eva'}
python - sql        # diferencia: en python pero no en sql
python ^ sql        # diferencia simétrica: en uno solo

ciudades = ["Bilbao", "Getxo", "Bilbao"]
unicas = sorted(set(ciudades))     # ['Bilbao', 'Getxo']
```

**Ojo con este error.** `{}` crea un **diccionario** vacío, no un conjunto. El conjunto vacío es `set()`.

> **Explícalo.** Para saber si un usuario está en una lista de un millón de nombres, ¿por qué conviene convertirla antes en un conjunto?

## 7. Estructuras anidadas

Las estructuras se combinan. Una lista de diccionarios es la forma natural de guardar una tabla, y es exactamente lo que devuelve una API en JSON:

```python
alumnos = [
    {"nombre": "Ana", "notas": {"python": 9, "sql": 7}},
    {"nombre": "Luis", "notas": {"python": 6}},
]
alumnos[0]["notas"]["sql"]             # 7: posición, luego clave, luego clave
alumnos[1]["notas"]["sql"] = 8         # añade la nota que faltaba
```

Para leer una expresión anidada, ve de izquierda a derecha y pregúntate en cada corchete: ¿qué tengo ahora, una lista o un diccionario?

## Comprueba lo que sabes

1. ¿Qué estructura usarías para guardar los DNI de los asistentes a un evento, sin repetidos? ¿Y el precio de cada producto de una tienda?
2. ¿Qué imprime `print([1, 2, 3].append(4))`?
3. ¿Qué valen `x` e `y` tras `x, y = "ab"`?
4. Con `d = {"a": 1}`, ¿qué diferencia hay entre `d["b"]` y `d.get("b")`?
5. ¿Por qué una lista no puede ser clave de un diccionario y una tupla sí?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 3.1 «Data Structures and Sequences»: tuplas, listas, diccionarios y conjuntos, con más ejemplos de desempaquetado. Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-builtin.html).
- [Tutorial oficial de Python, cap. 5](https://docs.python.org/es/3/tutorial/datastructures.html): estructuras de datos, en español.
