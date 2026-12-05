# Teoría · 3 · Estructuras de control

## 1. Decidir: if, elif y else

Un `if` ejecuta un bloque solo si se cumple una condición. El bloque se marca con **dos puntos** y **sangría** de 4 espacios: en Python la sangría no es estética, es la sintaxis.

**Ejemplo resuelto: tarifa de un aparcamiento.**

```python
minutos = int(input("Minutos aparcado: "))

if minutos <= 15:                 # 1
    precio = 0
elif minutos <= 60:               # 2
    precio = 1.5
else:                             # 3
    precio = 1.5 + (minutos - 60) * 0.03

print(f"A pagar: {precio:.2f} €")
```

1. Las condiciones se comprueban **en orden** y solo se ejecuta el primer bloque que se cumple.
2. Por eso basta con `minutos <= 60`: si hemos llegado aquí, ya sabemos que `minutos > 15`. No hace falta escribir `15 < minutos <= 60`.
3. `else` no lleva condición: recoge todo lo que no ha entrado antes.

> **Explícalo.** ¿Qué cobraría el programa por 10 minutos si se intercambiaran el orden del `if` y el `elif`? ¿Por qué el orden de las condiciones importa?

Python permite encadenar comparaciones como en matemáticas: `0 <= nota <= 10`. Y cualquier valor se puede usar como condición: `0`, `""`, `[]`, `{}` y `None` cuentan como falso; casi todo lo demás, como verdadero. Así, `if lista:` significa «si la lista no está vacía».

Para elegir entre dos valores en una sola línea existe la expresión condicional:

```python
estado = "aprobado" if nota >= 5 else "suspenso"
```

**Ojo con este error.**

```python
if color == "rojo" or "verde":      # siempre es verdadero
    print("Color de semáforo")
```

`or` une dos condiciones completas, y `"verde"` por sí sola es una cadena no vacía, es decir, verdadera. Lo correcto es `color == "rojo" or color == "verde"`, o mejor, `color in ("rojo", "verde")`.

## 2. Decidir entre muchos casos: match

Desde Python 3.10, `match` compara un valor con varios patrones. Es útil para menús y para órdenes de texto:

```python
match opcion:
    case "1":
        print("Sumar")
    case "2" | "3":                 # varias opciones en un caso
        print("Restar o dividir")
    case _:                         # cualquier otro valor
        print("Opción no válida")
```

`match` no hace nada que no pueda hacer un `if`/`elif`, pero cuando se compara la **misma** variable con muchos valores se lee mejor.

## 3. Repetir un número conocido de veces: for

`for` recorre los elementos de cualquier **iterable**: una lista, una cadena, un diccionario, un rango. En cada vuelta, la variable del bucle toma el siguiente elemento.

**Ejemplo resuelto: la media de unas notas.**

```python
notas = [7.5, 4, 9, 6]
total = 0                          # 1
for nota in notas:                 # 2
    total = total + nota           # 3
media = total / len(notas)         # 4
print(f"Media: {media:.2f}")       # Media: 6.62
```

1. El **acumulador** se crea antes del bucle. Si se creara dentro, volvería a 0 en cada vuelta.
2. `nota` vale 7.5 en la primera vuelta, 4 en la segunda… No hace falta manejar índices.
3. Cada vuelta suma una nota a lo acumulado. Es el patrón más repetido de la programación: *inicializar, acumular, usar*.
4. La división va **fuera** del bucle, sin sangría: se hace una sola vez, al final.

> **Explícalo.** ¿Qué imprimiría el programa si la línea 4 tuviera sangría y estuviera dentro del `for`?

> **Ahora tú.** Usa el mismo patrón para encontrar la nota más alta sin usar `max()`.
> ```python
> maxima = notas[0]
> for nota in notas:
>     if ___:
>         maxima = ___
> print(maxima)
> ```

**Herramientas para recorrer.**

| Función | Da | Ejemplo |
|---|---|---|
| `range(n)` | 0, 1, …, n−1 | `for i in range(3)` → 0, 1, 2 |
| `range(a, b, paso)` | de `a` a `b`−1 de `paso` en `paso` | `range(10, 0, -2)` → 10, 8, 6, 4, 2 |
| `enumerate(seq)` | pares (posición, elemento) | `for i, x in enumerate(["a", "b"])` |
| `zip(a, b)` | pares de elementos de dos secuencias | `for nombre, nota in zip(nombres, notas)` |
| `d.items()` | pares (clave, valor) de un diccionario | `for clave, valor in d.items()` |
| `reversed(seq)`, `sorted(seq)` | la secuencia al revés u ordenada | `for x in sorted(notas)` |

McKinney insiste en `enumerate`: es la forma idiomática de tener a la vez la posición y el valor, en lugar de `for i in range(len(lista))` y `lista[i]`.

## 4. Repetir mientras se cumpla algo: while

`while` repite un bloque **mientras** su condición sea verdadera. Se usa cuando no se sabe de antemano cuántas vueltas habrá: pedir datos hasta que sean válidos, esperar una respuesta, un menú.

**Ejemplo resuelto: pedir un dato hasta que sea válido.**

```python
edad = int(input("Edad: "))              # 1
while edad < 0 or edad > 120:            # 2
    print("Edad no válida.")
    edad = int(input("Edad: "))          # 3
print(f"Registrada la edad {edad}")
```

1. Hay que pedir el dato **antes** del bucle para poder comprobarlo la primera vez.
2. La condición describe cuándo hay que **seguir** preguntando, no cuándo parar.
3. Dentro del bucle algo tiene que cambiar la condición. Si no, el bucle no termina nunca.

Otra forma habitual es el bucle infinito con salida explícita:

```python
while True:
    orden = input("> ")
    if orden == "salir":
        break
    print(f"Has escrito {orden}")
```

**Ojo con este error.**

```python
i = 0
while i < 5:
    print(i)
# falta i += 1: imprime 0 para siempre
```

Si un programa se queda colgado, detenlo con Ctrl+C y busca qué variable de la condición no cambia dentro del bucle.

## 5. break, continue y el else de los bucles

- `break` sale del bucle en ese momento.
- `continue` salta al principio de la siguiente vuelta.
- `pass` no hace nada. Sirve para dejar un bloque vacío mientras se escribe el programa.
- Un `for` o un `while` pueden llevar `else`: se ejecuta solo si el bucle terminó **sin** `break`.

**Ejemplo resuelto: buscar un elemento.**

```python
usuarios = ["ana", "luis", "eva"]
buscado = "marta"
for u in usuarios:
    if u == buscado:
        print("Encontrado")
        break
else:
    print("No está")          # solo si el for recorrió todo sin break
```

El `else` evita una variable auxiliar del tipo `encontrado = False`. Fíjate en su sangría: va a la altura del `for`, no del `if`.

> **Explícalo.** ¿Qué imprime el programa si `buscado = "luis"`? ¿Se llega a comparar con `"eva"`?

## 6. Bucles anidados

Un bucle dentro de otro recorre combinaciones: filas y columnas, cada alumno y cada asignatura. Por cada vuelta del exterior, el interior da **todas** sus vueltas.

```python
for fila in range(1, 4):
    for col in range(1, 4):
        print(fila * col, end="\t")    # end evita el salto de línea
    print()                            # salto al terminar cada fila
```

## Comprueba lo que sabes

1. ¿Cuántas veces se ejecuta el cuerpo de `for i in range(2, 10, 3)`? ¿Qué valores toma `i`?
2. ¿Cuándo usarías `while` en vez de `for`?
3. ¿Qué diferencia hay entre `break` y `continue`?
4. ¿Qué imprime `for c in "hola": print(c.upper(), end="")`?
5. ¿Qué es un acumulador y dónde se inicializa?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 2.3, «Control Flow» (`if`, `for`, `while`, `range`, expresión condicional) y apartado 3.1, «Built-In Sequence Functions» (`enumerate`, `zip`, `sorted`, `reversed`). Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-basics.html).
- [Tutorial oficial de Python, cap. 4](https://docs.python.org/es/3/tutorial/controlflow.html): control de flujo y `match`, en español.
