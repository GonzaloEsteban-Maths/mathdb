# Teoría · 4 · Manejo de errores y funciones

## 1. Leer un error

Cuando algo falla, Python se detiene y muestra un **traceback**. Se lee **de abajo arriba**: la última línea dice qué ha pasado, y las de encima, dónde.

```text
Traceback (most recent call last):
  File "notas.py", line 3, in <module>
    media = total / len(notas)
            ~~~~~~^~~~~~~~~~~~
ZeroDivisionError: division by zero
```

| Excepción | Cuándo aparece |
|---|---|
| `SyntaxError` | el código está mal escrito; no llega a ejecutarse |
| `NameError` | se usa una variable que no existe (¿una errata?) |
| `TypeError` | operación con un tipo que no la admite: `"a" + 1` |
| `ValueError` | el tipo es correcto pero el valor no: `int("doce")` |
| `IndexError` | posición fuera de la lista |
| `KeyError` | clave que no está en el diccionario |
| `ZeroDivisionError` | división entre cero |
| `FileNotFoundError` | el archivo no existe |

> **Explícalo.** En el traceback de arriba, ¿cuánto valía `len(notas)`? ¿Qué tendría que pasar antes en el programa para llegar a ese error?

## 2. Capturar errores: try y except

Hay errores que son **fallos del programa** (una errata, un `NameError`) y deben corregirse en el código. Otros son **situaciones previsibles** que dependen del exterior: el usuario escribe letras, el archivo no está, la red falla. Para estos últimos existe `try`/`except`.

**Ejemplo resuelto: pedir un número sin que el programa se rompa.**

```python
while True:
    texto = input("Cantidad: ")
    try:
        cantidad = int(texto)            # 1
    except ValueError:                   # 2
        print(f"«{texto}» no es un número entero.")
    else:                                # 3
        break
print(f"Has pedido {cantidad} unidades")
```

1. Dentro del `try` va **solo** la línea que puede fallar. Cuanto menos código, más claro queda qué error se está tratando.
2. Se captura el error **concreto** que se espera. Un `except:` sin tipo capturaría también erratas y hasta Ctrl+C, y escondería fallos reales.
3. `else` se ejecuta si no hubo excepción: aquí, salir del bucle. Combinarlo con `while True` es el patrón habitual para validar entradas.

**Las cuatro partes.**

```python
try:
    f = open("datos.txt")
    datos = f.read()
except FileNotFoundError:
    print("No encuentro el archivo")
except (PermissionError, IsADirectoryError):   # varias excepciones a la vez
    print("No puedo leerlo")
else:
    print(f"Leídos {len(datos)} caracteres")    # solo si todo fue bien
finally:
    print("Fin del intento")                    # siempre, haya error o no
```

Si quieres ver el mensaje original del error, captúralo con `as`: `except ValueError as e: print(e)`.

**Ojo con este error.**

```python
try:
    edad = int(input("Edad: "))
    precio = 10 / edad
    print(precio)
except:
    print("Edad no válida")
```

Si el usuario escribe `0`, el mensaje dice «Edad no válida», pero el problema es otro (una división entre cero). El `except` genérico mezcla errores distintos con el mismo mensaje. Mejor: `except ValueError` y `except ZeroDivisionError` por separado.

## 3. Lanzar errores: raise

Tu propio código también puede detectar situaciones imposibles y avisar con `raise`:

```python
if nota < 0 or nota > 10:
    raise ValueError(f"Nota fuera de rango: {nota}")
```

Es mejor que imprimir un mensaje y seguir: quien use tu código decide cómo tratar el error, y no hay resultados equivocados que pasen desapercibidos.

## 4. Funciones: dar nombre a un trozo de programa

Una función agrupa instrucciones bajo un nombre para poder usarlas muchas veces. Recibe datos (**parámetros**), hace algo con ellos y **devuelve** un resultado con `return`.

**Ejemplo resuelto: precio con IVA.**

```python
def precio_con_iva(base, iva):           # 1
    total = base * (1 + iva / 100)       # 2
    return round(total, 2)               # 3

p = precio_con_iva(50, 21)               # 4
print(p)                                 # 60.5
print(precio_con_iva(10, 10) * 3)        # 33.0
```

1. `def` define la función. `base` e `iva` son **parámetros**: nombres que solo existen dentro de ella.
2. `total` también es local: fuera de la función no existe.
3. `return` termina la función y entrega el valor a quien la llamó.
4. Al llamarla, los **argumentos** (50 y 21) se asignan a los parámetros en orden. El resultado se puede guardar o usar dentro de otra expresión.

> **Explícalo.** La segunda llamada multiplica el resultado por 3. ¿Funcionaría igual si la función hiciera `print(total)` en lugar de `return`? ¿Qué se imprimiría?

**Ojo con este error: imprimir no es devolver.**

```python
def doble(x):
    print(x * 2)

resultado = doble(5)      # imprime 10
print(resultado + 1)      # TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

Una función sin `return` devuelve `None`. Regla práctica: las funciones **calculan y devuelven**; el programa principal decide qué imprimir.

## 5. Devolver varios valores

Una función puede devolver varios resultados separados por comas. En realidad devuelve una **tupla**, que se desempaqueta al recibirla (lección 2):

```python
def estadisticas(numeros):
    return min(numeros), max(numeros), sum(numeros) / len(numeros)

minimo, maximo, media = estadisticas([4, 8, 6])
```

McKinney señala que esta posibilidad, sencilla, es una de las cosas que más se echan de menos al pasar de Python a otros lenguajes.

## 6. Documentar una función

Una función bien escrita se entiende sin leer su código. Dos herramientas:

- **Type hints**: indican qué tipos espera y qué devuelve. Python no los comprueba al ejecutar, pero el editor sí los usa para avisarte.
- **Docstring**: una cadena justo debajo de `def` que explica qué hace. Es lo que muestra `help()`.

```python
def media(numeros: list[float]) -> float:
    """Devuelve la media aritmética de una lista no vacía de números."""
    if not numeros:
        raise ValueError("La lista está vacía")
    return sum(numeros) / len(numeros)

help(media)
```

> **Ahora tú.** Completa la función para que devuelva el área de un rectángulo y lance un `ValueError` si algún lado es negativo.
> ```python
> def area_rectangulo(ancho: float, alto: float) -> float:
>     """___"""
>     if ___:
>         raise ___
>     return ___
> ```

## 7. Ámbito: qué ve cada función

Las variables creadas dentro de una función son **locales**: nacen al llamarla y desaparecen al terminar. Una función puede **leer** variables del programa principal (globales), pero si les asigna un valor crea una local con el mismo nombre. Lo limpio es que todo lo que una función necesita le llegue por parámetros y todo lo que produce salga por `return`.

## Comprueba lo que sabes

1. ¿Qué excepción da `{"a": 1}["b"]`? ¿Y `len(5)`?
2. ¿Cuándo se ejecuta el bloque `else` de un `try`? ¿Y el `finally`?
3. ¿Qué devuelve una función que no tiene `return`?
4. ¿Qué diferencia hay entre parámetro y argumento?
5. ¿Por qué es mala idea envolver todo un programa en `try: … except: pass`?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 3.2: «Functions», «Namespaces, Scope, and Local Functions», «Returning Multiple Values» y «Errors and Exception Handling». Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-builtin.html).
- [Tutorial oficial de Python, cap. 8](https://docs.python.org/es/3/tutorial/errors.html): errores y excepciones, en español.
