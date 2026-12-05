<!-- etiquetas: programación, estructuras de control -->

# 3 · Estructuras de control

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Las estructuras que cambian el orden en que se ejecuta un programa: **condicionales** para decidir y **bucles** para repetir. Al final, las alternativas de Python al `switch` de otros lenguajes, con diccionarios y con `match-case`. Sesión de **2-3 horas**, que termina con la primera versión de la calculadora.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-03-control-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-03-control/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-03-control-ejercicios) | 16 ejercicios en tres niveles y la calculadora sin funciones |
| [Ejercicios (PDF)](entradas/python-03-control/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## La indentación manda

En Python, los bloques no se delimitan con llaves: se delimitan con **sangría** (4 espacios por convenio). Todo lo que tiene la misma sangría bajo un `if`, `for` o `while` forma parte de su bloque, y el bloque termina cuando la sangría vuelve atrás. Una sangría mal puesta produce un `IndentationError` o, peor, un programa que hace otra cosa.

## Condicionales

Ejecutan un bloque solo si se cumple una condición. `elif` y `else` son opcionales.

```python
numero = 15

if numero > 10:
    print("Mayor que 10")
elif numero == 10:
    print("Igual a 10")
else:
    print("Menor que 10")
```

Los condicionales se pueden **anidar** y **combinar** con operadores lógicos:

```python
edad = 70
if edad >= 18:
    if edad > 65:
        print("Eres jubilado")
    else:
        print("Eres adulto")
else:
    print("Eres menor de edad")

es_estudiante, tiene_beca = True, False
if es_estudiante and tiene_beca:
    print("Beca aprobada")
elif es_estudiante and not tiene_beca:
    print("Sin beca")
```

- `and`: deben cumplirse todas las condiciones.
- `or`: basta con que se cumpla una.
- `not`: invierte el valor de una condición.

## Bucles

### while

Repite un bloque **mientras se cumpla una condición**. Es útil cuando no se sabe de antemano cuántas vueltas habrá.

```python
contador = 1
while contador <= 5:
    print(f"Contador: {contador}")
    contador += 1      # sin esto, el bucle no termina nunca
```

### for

Recorre una **secuencia** elemento a elemento: lista, tupla, cadena, conjunto o rango de números.

```python
frutas = ["manzana", "banana", "cereza"]
for fruta in frutas:
    print(fruta)

for i in range(1, 6):          # 1, 2, 3, 4, 5 (el 6 no se incluye)
    print(i)

for i, fruta in enumerate(frutas):   # índice y elemento a la vez
    print(f"Índice: {i}, Fruta: {fruta}")
```

`range(n)` va de 0 a `n-1`; `range(inicio, fin, paso)` admite un paso, que puede ser negativo.

| Usa… | cuando… |
|---|---|
| `while` | no sabes cuántas iteraciones harán falta, pero sí la condición para seguir |
| `for` | recorres una secuencia o el número de iteraciones es conocido |

### Bucles anidados

Un bucle dentro de otro recorre estructuras de dos dimensiones, como una matriz:

```python
matriz = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
for fila in matriz:
    for elemento in fila:
        print(elemento, end=" ")
    print()            # salto de línea al acabar cada fila
```

## Control de flujo: break, continue, else y pass

- **`break`** sale del bucle inmediatamente.
- **`continue`** salta el resto de la iteración actual y pasa a la siguiente.
- **`else`** tras un `for` o un `while` se ejecuta si el bucle termina **sin** `break`.
- **`pass`** no hace nada: rellena un bloque que de momento debe estar vacío.

```python
for i in range(10):
    if i % 2 == 0:
        continue       # salta los pares
    if i > 7:
        break          # para al llegar a 9
    print(i)           # 1 3 5 7

for n in [2, 4, 6]:
    if n == 3:
        print("Encontrado")
        break
else:
    print("No se encontró el 3")
```

Un patrón muy habitual es `while True` con `break`, para repetir hasta que el usuario acierte:

```python
numero_secreto = 7
while True:
    intento = int(input("Adivina el número (1-10): "))
    if intento == numero_secreto:
        print("¡Adivinaste!")
        break
    print("Intenta de nuevo.")
```

## Alternativas a switch

Lenguajes como C, Java o JavaScript tienen `switch-case`, que elige un bloque según el valor de una expresión. Python lo resuelve de tres formas.

**1. Con `if-elif-else`**, la forma clásica:

```python
def procesar(accion):
    if accion == "iniciar":
        return "Comenzando..."
    elif accion == "detener":
        return "Deteniendo..."
    else:
        return "Acción no reconocida"
```

**2. Con un diccionario**, que asocia cada caso a un valor. Es más limpio y escala mejor cuando hay muchos casos:

```python
respuestas = {"iniciar": "Comenzando...", "detener": "Deteniendo..."}
print(respuestas.get("iniciar", "Acción no reconocida"))
```

**3. Con `match-case`** (Python 3.10 o posterior). `case _` recoge cualquier otro caso, como el `default` de otros lenguajes:

```python
def procesar(accion):
    match accion:
        case "iniciar":
            return "Comenzando..."
        case "detener":
            return "Deteniendo..."
        case _:
            return "Acción no reconocida"
```

## Resumen

- La indentación define los bloques.
- `if / elif / else` decide; `and`, `or` y `not` combinan condiciones.
- `while` repite mientras se cumpla una condición; `for` recorre secuencias y `range()`.
- `break` sale del bucle, `continue` salta a la siguiente vuelta y el `else` de un bucle se ejecuta si no hubo `break`.
- Para muchos casos, un diccionario o `match-case` queda más limpio que una cadena de `elif`.

**[Hoja de teoría →](#python-03-control-teoria)** · **[Hoja de ejercicios →](#python-03-control-ejercicios)** · Anterior: [2 · Estructuras de datos](#python-02-estructuras-datos) · Siguiente: [4 · Errores y funciones](#python-04-errores-funciones)
