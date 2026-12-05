<!-- etiquetas: programación, estructuras de datos -->

# 2 · Estructuras de datos

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Las cuatro colecciones básicas de Python: **listas, tuplas, diccionarios y conjuntos**. Cómo se crean, cómo se añaden, consultan y eliminan elementos, y una trampa que conviene entender pronto: la diferencia entre un alias, una copia superficial y una copia profunda. Sesión de **2-3 horas**.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-02-estructuras-datos-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-02-estructuras-datos/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-02-estructuras-datos-ejercicios) | 10 ejercicios y 2 retos: de las operaciones básicas a las estructuras anidadas |
| [Ejercicios (PDF)](entradas/python-02-estructuras-datos/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## De un vistazo

| Estructura | Sintaxis | ¿Ordenada? | ¿Modificable? | ¿Duplicados? |
|---|---|---|---|---|
| Lista | `[1, 2, 3]` | Sí | Sí | Sí |
| Tupla | `(1, 2, 3)` | Sí | **No** | Sí |
| Diccionario | `{"a": 1}` | Por clave* | Sí | Claves únicas |
| Conjunto | `{1, 2, 3}` | No | Sí | **No** |

\*Desde Python 3.7 los diccionarios conservan el orden de inserción, pero sus valores se consultan por clave, no por posición.

## Listas

Colección **ordenada y modificable**. Sus elementos pueden ser de cualquier tipo y se indexan desde 0, igual que las cadenas.

```python
lista = [1, 2, "Python", True, 3.14]

lista.append("nuevo")      # añade al final
lista.insert(1, "medio")   # inserta en la posición 1
lista[0] = 100             # modifica un elemento

lista.remove("nuevo")      # elimina la primera aparición de ese valor
quitado = lista.pop(2)     # elimina por índice y devuelve el elemento
del lista[0]               # elimina por índice

lista[-1]                  # último elemento
lista[1:3]                 # sublista con los índices 1 y 2
```

Para unir una lista de cadenas en un solo texto se usa `join()`, que es un método **del separador**:

```python
nombres = ["Daniel", "Nahikari", "Borja"]
", ".join(nombres)         # 'Daniel, Nahikari, Borja'
```

### Alias, copia superficial y copia profunda

Asignar una lista a otra variable **no la copia**: las dos variables apuntan a la misma lista (alias).

```python
original = [1, 2, 3]
alias = original           # misma lista
copia = original[:]        # copia: también original.copy() o list(original)

alias[0] = 99
print(original)            # [99, 2, 3]: el alias la ha cambiado
copia[1] = 0
print(original)            # [99, 2, 3]: la copia es independiente
```

Con listas **anidadas** la copia normal se queda corta:

- **Copia superficial** (`copy.copy()`, `[:]`, `.copy()`): copia solo el primer nivel. Las sublistas se comparten, así que cambiar un elemento anidado afecta a las dos.
- **Copia profunda** (`copy.deepcopy()`): copia todos los niveles. No se comparte nada.

```python
import copy

original = [[1, 2], [3, 4]]
superficial = copy.copy(original)
superficial[0][0] = 100    # cambia también original[0][0]

profunda = copy.deepcopy(original)
profunda[0][0] = -1        # original no cambia
```

Para verlo paso a paso, pega el código en [Python Tutor](https://pythontutor.com/python-compiler.html), que dibuja las flechas de cada referencia.

### Listas anidadas

Una lista de listas sirve para representar una matriz. Se accede con dos índices: fila y columna.

```python
matriz = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
matriz[0][1]       # 2
matriz[1][2] = 60  # cambia el 6 por 60
```

## Tuplas

Como una lista, pero **inmutable**: una vez creada no se puede modificar. Se usan para datos que no deben cambiar (coordenadas, registros) y son algo más ligeras.

```python
tupla = (1, 2, "Python", True, 3.14)
tupla[0], tupla[-1]        # (1, 3.14)
# tupla[1] = 5             # TypeError: las tuplas no se modifican

a, b, c = tupla[0:3]       # desempaquetado: tantas variables como elementos

# Para "modificarla", se pasa a lista y se vuelve a tupla
temporal = list(tupla)
temporal.append("nuevo")
tupla = tuple(temporal)
```

## Diccionarios

Colección de pares **clave: valor**. Se accede a los valores por su clave, no por posición. Las claves no se repiten.

```python
persona = {"nombre": "Juan", "edad": 25, "ciudad": "Madrid"}

persona["profesion"] = "Ingeniero"   # añade
persona["edad"] = 26                 # modifica
persona.update({"edad": 27, "pais": "España"})

persona["nombre"]                    # 'Juan'
persona.get("telefono", "No consta") # sin error si la clave no existe

del persona["ciudad"]                # elimina
pais = persona.pop("pais")           # elimina y devuelve

", ".join(persona.keys())            # 'nombre, edad, profesion'
```

Igual que con las listas, `otro = persona` crea un alias y `persona.copy()`, una copia superficial.

**Diccionarios anidados.** Un valor puede ser otro diccionario o una lista:

```python
alumnos = {
    "alumno1": {"nombre": "Ana", "cursos": ["Biología", "Química"]},
}
alumnos["alumno1"]["cursos"][0]      # 'Biología'
alumnos["alumno2"] = {"nombre": "Luis", "cursos": ["Física"]}
```

## Conjuntos

Colección **no ordenada de elementos únicos**. Es la forma más rápida de eliminar duplicados. No tiene índices, pero se puede recorrer con un bucle.

```python
conjunto = {1, 2, 3}
conjunto.add(4)
conjunto.add(2)            # no hace nada: ya estaba
conjunto.discard(1)        # elimina; no da error si no está
conjunto.remove(10)        # elimina; KeyError si no está

lista = [6, 1, 1, 2, 2, 3, 3, 4, 5]
set(lista)                 # {1, 2, 3, 4, 5, 6}
```

Operaciones de teoría de conjuntos:

```python
a = {1, 2, 3}
b = {3, 4, 5}
a.union(b)                 # {1, 2, 3, 4, 5}    también a | b
a.intersection(b)          # {3}                a & b
a.difference(b)            # {1, 2}             a - b
a.symmetric_difference(b)  # {1, 2, 4, 5}       a ^ b
```

## Conversiones

`list()`, `tuple()` y `set()` convierten una colección en otra. Pasar por `set()` elimina duplicados, pero pierde el orden.

## Resumen

- **Listas**: ordenadas y modificables. **Tuplas**: ordenadas e inmutables.
- **Diccionarios**: pares clave-valor; usa `.get()` para leer sin riesgo de error.
- **Conjuntos**: sin orden y sin duplicados; unión, intersección y diferencia.
- `b = a` no copia nada. Con estructuras anidadas, solo `copy.deepcopy()` hace una copia del todo independiente.

**[Hoja de teoría →](#python-02-estructuras-datos-teoria)** · **[Hoja de ejercicios →](#python-02-estructuras-datos-ejercicios)** · Anterior: [1 · Primeros pasos](#python-01-primeros-pasos) · Siguiente: [3 · Estructuras de control](#python-03-control)
