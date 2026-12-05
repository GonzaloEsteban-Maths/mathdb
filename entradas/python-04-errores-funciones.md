<!-- etiquetas: programación, manejo de errores, funciones -->

# 4 · Manejo de errores y funciones

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Dos herramientas para escribir programas que no se rompen y se entienden: los bloques **`try / except`**, que capturan los errores en vez de dejar que paren el programa, y las **funciones**, que empaquetan un trozo de código para reutilizarlo. Sesión de **2-3 horas**.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-04-errores-funciones-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-04-errores-funciones/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-04-errores-funciones-ejercicios) | 5 ejercicios de excepciones y 5 de funciones |
| [Ejercicios (PDF)](entradas/python-04-errores-funciones/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## Excepciones

Una **excepción** es un error que ocurre mientras el programa se ejecuta y que interrumpe su flujo normal. Algunas frecuentes:

| Excepción | Cuándo ocurre |
|---|---|
| `ZeroDivisionError` | Al dividir entre cero |
| `ValueError` | Al convertir un valor inválido, como `int("hola")` |
| `IndexError` | Al acceder a una posición que no existe en una lista |
| `KeyError` | Al pedir una clave que no está en un diccionario |
| `FileNotFoundError` | Al abrir un archivo que no existe |
| `TypeError` | Al operar con tipos incompatibles, como `"a" + 1` |

## try y except

El código que puede fallar va en `try`. Si se produce un error, Python salta al `except` que corresponda y el programa sigue en lugar de terminar.

```python
try:
    numero = int(input("Introduce un número: "))
    resultado = 10 / numero
except ValueError:
    print("Entrada inválida: debes introducir un número.")
except ZeroDivisionError:
    print("No se puede dividir entre cero.")
```

Un `except` sin tipo lo captura **todo**. Úsalo con cuidado: también oculta errores que no esperabas y que te convendría ver. Con `as` se puede guardar el error para mostrar su mensaje:

```python
try:
    resultado = 10 / 0
except ZeroDivisionError as e:
    print("Error:", e)      # Error: division by zero
```

### else y finally

- **`else`** se ejecuta solo si **no** ha habido excepción.
- **`finally`** se ejecuta **siempre**, haya error o no. Sirve para liberar recursos: cerrar archivos o conexiones.

```python
try:
    numero = int(input("Introduce un número válido: "))
except ValueError:
    print("No has introducido un número.")
else:
    print(f"Has introducido {numero} correctamente.")
finally:
    print("Fin de la comprobación.")
```

### try anidados

Un `try` puede contener otro, para tratar por separado los errores de cada fase:

```python
try:
    f = open("datos.txt", "r")
    try:
        numero = int(f.read())
        print(f"El número es {numero}")
    except ValueError:
        print("El archivo no contiene un número válido.")
    finally:
        f.close()
except FileNotFoundError:
    print("El archivo no existe.")
```

### Lanzar excepciones con raise

También podemos provocar un error a propósito cuando un dato no es válido, y crear tipos de error propios heredando de `Exception`:

```python
def dividir(a, b):
    if b == 0:
        raise ZeroDivisionError("No se puede dividir entre cero.")
    return a / b

class MiError(Exception):
    pass

try:
    raise MiError("Este es un error personalizado.")
except MiError as e:
    print(e)
```

**Buenas prácticas:** captura solo las excepciones que esperas, evita el `except` genérico y usa `finally` para limpiar.

## Funciones

Una **función** es un bloque de código reutilizable que hace una tarea concreta: recibe unos valores de entrada, opera con ellos y devuelve un resultado. Sirven para:

- **Reutilizar** código: se escribe una vez y se usa muchas.
- **Leer** mejor el programa: cada función se ocupa de una tarea.
- **Modularizar**: varias personas pueden trabajar en funciones distintas.
- **Depurar**: cada función se prueba por separado.

### Definir y llamar

```python
def saludar(nombre):          # def + nombre + parámetros
    print(f"Hola, {nombre}")  # cuerpo: dura lo que dura la sangría

saludar("Ana")                # llamada con un argumento
```

Definir la función no ejecuta nada: solo guarda las instrucciones. El código corre al **llamarla**, y los paréntesis son obligatorios aunque no haya argumentos. `saludar` a secas es la función en sí; `saludar()` la ejecuta.

### Devolver un resultado: return

Una función sin `return` devuelve `None`. Con `return` entrega un valor que podemos guardar o usar directamente:

```python
def suma1(x):
    return x + 1

resultado = suma1(41)         # 42

def es_par(num):
    return num % 2 == 0

if es_par(10):                # el resultado se usa "al vuelo"
    print("Es par")
```

Para devolver varios valores, se separan con comas. Python los empaqueta en una tupla, que se puede desempaquetar al recibirla:

```python
from math import pi

def datos_circulo(radio):
    return pi * radio**2, 2 * pi * radio

area, perimetro = datos_circulo(3)
```

### Documentar: type hints y docstring

Las **sugerencias de tipo** (*type hints*) indican qué tipo espera la función y qué devuelve. El **docstring** resume para qué sirve. Ninguno de los dos cambia lo que hace la función, pero los editores los muestran como ayuda (en Spyder, VS Code o Jupyter, con `help(es_par)`).

```python
def es_par(num: int) -> bool:
    """Devuelve True si num es par y False si es impar."""
    return num % 2 == 0
```

### Funciones que usan otras funciones

Una función puede llamar a otras. Así, un problema grande se divide en piezas pequeñas:

```python
def imprime_si_es_par(num):
    if es_par(num):
        print("Es par")
    else:
        print("Es impar")
```

## Resumen

- `try` contiene el código peligroso, `except` trata cada tipo de error, `else` se ejecuta si todo fue bien y `finally` siempre.
- `raise` lanza un error a propósito.
- `def` define una función; llamarla con `()` la ejecuta; `return` devuelve el resultado (o `None` si no hay `return`).
- Los *type hints* y el docstring documentan la función sin cambiar su comportamiento.

**[Hoja de teoría →](#python-04-errores-funciones-teoria)** · **[Hoja de ejercicios →](#python-04-errores-funciones-ejercicios)** · Anterior: [3 · Estructuras de control](#python-03-control) · Siguiente: [5 · Funciones II y módulos](#python-05-funciones-modulos)
