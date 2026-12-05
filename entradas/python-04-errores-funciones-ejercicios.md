# Ejercicios · 4 · Manejo de errores y funciones

## Repaso de las lecciones 2 y 3

**1.** Con `precios = {"pan": 1.1, "leche": 0.9, "café": 4.5}`, recorre el diccionario con `.items()` e imprime solo los productos que cuestan más de 1 €.

**2.** Pide palabras al usuario hasta que escriba «fin» y guárdalas en una lista. Al terminar, muestra cuántas había y cuántas eran distintas.

## Ejercicios de la lección

**3. División segura** (`ZeroDivisionError`). Completa el bloque para que el programa no falle si el segundo número es 0.

```python
num1 = int(input("Introduce el primer número: "))
num2 = int(input("Introduce el segundo número: "))

try:
    resultado = ___          # divide num1 entre num2
    print(f"El resultado es: {resultado}")
except ___:                  # ¿qué error aparece al dividir entre cero?
    print("¡Error! No se puede dividir entre cero.")
```

**4. De texto a número** (`ValueError`). Captura el error si el usuario escribe letras en vez de su edad.

```python
texto = input("¿Cuántos años tienes? ")

try:
    edad = ___               # convierte texto a entero
    print(f"Tienes {edad} años.")
except ___:
    print("¡Eso no es un número! Introduce solo dígitos.")
```

**5. Posición en una lista** (`IndexError`). Captura el error si la posición no existe.

```python
frutas = ["manzana", "plátano", "naranja"]
print(f"Tenemos {len(frutas)} frutas. Las posiciones válidas son 0, 1 y 2.")
posicion = int(input("¿Qué posición quieres consultar? "))

try:
    fruta = ___              # el elemento de frutas en posicion
    print(f"La fruta en esa posición es: {fruta}")
except ___:
    print("¡Error! Esa posición no existe en la lista.")
```

*Mejora:* ¿qué ocurre si el usuario escribe «dos»? Captura también ese error. ¿Dónde tiene que estar ahora el `int(input(...))`?

**6. Abrir un archivo** (`FileNotFoundError`). Intenta abrir `datos.txt` y mostrar su contenido. Si no existe, muestra un mensaje claro.

**7. Consultar un diccionario** (`KeyError`). Con `precios = {"manzana": 1.20, "pan": 0.90, "leche": 0.85}`, el usuario escribe un producto y el programa muestra su precio o avisa de que no existe. Resuélvelo con `try` y después sin él, con `.get()`. ¿Cuál prefieres aquí?

**8. Hasta que sea válido.** Pide una nota entre 0 y 10 y repite la pregunta hasta que el usuario escriba un número válido **y** dentro del rango. Usa `while True`, `try`, `except` y `else`.

**9. El mayor.** Escribe una función que reciba dos números y devuelva el mayor, sin usar `max()`.

**10. Divisible.** Escribe una función que devuelva `True` si el primer número es divisible entre el segundo. ¿Qué debería pasar si el segundo es 0? Decide entre devolver `False` o lanzar un error, y justifica tu decisión en un comentario.

**11. Áreas.** Escribe dos funciones: una que reciba el radio y devuelva el área del círculo, y otra que reciba base y altura y devuelva el área del triángulo. *Pista:* `from math import pi`.

**12. Área y perímetro.** Escribe una función que reciba el radio de un círculo y devuelva **a la vez** su área y su perímetro. Guárdalos en dos variables al llamarla.

**13. Documenta.** Añade *type hints* y un docstring a las funciones de los ejercicios 9 a 12 y comprueba con `help()` que aparecen.

**14. Nota con validación.** Escribe `calificacion(nota)`, que devuelva «suspenso», «aprobado», «notable» o «sobresaliente», y lance un `ValueError` si la nota no está entre 0 y 10. Úsala desde un programa que pida la nota y capture el error.

## Detecta el error

**15.**
```python
def cuadrado(x):
    print(x ** 2)

total = cuadrado(3) + cuadrado(4)
```

**16.** Siempre dice «Dato incorrecto», escriba lo que escriba el usuario.
```python
try:
    n = int(input("Número: "))
    print(10 / n)
    print(resultdo)
except:
    print("Dato incorrecto")
```

**17.** La función debería devolver la suma de toda la lista.
```python
def sumar(lista):
    total = 0
    for x in lista:
        total += x
        return total
```

## ¿try o if?

**18.** Para comprobar que el usuario ha escrito un número se puede usar `try: int(texto)` o `if texto.isdigit():`. Prueba las dos con `"42"`, `"-5"` y `"3.5"`. ¿Cuál falla con cuál? ¿Cuál elegirías?
