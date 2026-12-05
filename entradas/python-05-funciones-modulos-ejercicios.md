# Ejercicios · 5 · Funciones II y módulos

## Repaso de las lecciones 3 y 4

**1.** Escribe una función `pedir_entero(mensaje)` que pida un número al usuario hasta que escriba un entero válido y lo devuelva. La usarás en el resto de la hoja.

**2.** Escribe una función que reciba una lista de palabras y devuelva un diccionario `{palabra: longitud}`.

## Ejercicios de la lección

**3. Número primo.** Escribe `es_primo(n)`, que devuelva `True` o `False`. Pide el número con `pedir_entero` y muestra el resultado. *Pista:* en cuanto encuentres un divisor, `return False`.

**4. Precio final.** Escribe `calcular_precio_final` con estos parámetros:
- `precio` (obligatorio): el precio base;
- `impuesto` (por defecto, el 21 %): el porcentaje que se suma al precio base;
- `descuento` (por defecto, 0): una cantidad que se resta después de aplicar el impuesto.

Llámala con y sin cada parámetro opcional. *Pista:* los parámetros con valor por defecto van al final.

**5. Suma variable.** Escribe `sumar_todos(*numeros)`, que sume todos los números que reciba. ¿Qué devuelve si no recibe ninguno? *Pista:* `numeros` es una tupla.

**6. ¿Está ordenada?** Escribe `verificar_orden(lista)`, que devuelva `True` si los números están en orden ascendente. Una lista vacía o con un solo elemento cuenta como ordenada. No puedes usar `sorted()` ni ninguna función que ordene.

```python
print(verificar_orden([1, 2, 3, 4, 5]))   # True
print(verificar_orden([3, 2, 1]))         # False
```

**7. Solo por nombre.** Reescribe `calcular_precio_final` para que `impuesto` y `descuento` solo puedan pasarse por nombre. Comprueba qué error da `calcular_precio_final(100, 10)`.

**8. ¿Cambia o no cambia?** Antes de ejecutar este código, predice qué imprimirá. Después compruébalo y explica el resultado.

```python
def anadir(numero, lista):
    numero = numero + 1
    lista.append(numero)

n = 5
datos = [1, 2]
anadir(n, datos)
print(n, datos)
```

**9. Sin tocar el original.** Escribe `sin_negativos(lista)`, que devuelva una lista sin los números negativos **sin modificar** la lista que recibe. Comprueba después de llamarla que la original sigue igual.

**10. Recursividad.** Escribe una función recursiva que calcule $1 + 2 + \dots + n$. Indica en un comentario cuál es el caso base y qué pasa si lo quitas.

**11. Tu primer módulo.** Crea `operaciones.py` con `sumar` y `restar`. En otro archivo de la misma carpeta, impórtalo y usa las funciones de tres maneras: `import operaciones`, `from operaciones import sumar` e `import operaciones as op`. ¿Qué cambia al llamarlas?

**12. Pruebas que no molestan.** Añade a `operaciones.py` unas pruebas con `print`. Comprueba que salen al importar el módulo y después mételas en un bloque `if __name__ == "__main__":`. ¿Qué cambia?

**13. Biblioteca estándar.** Usa `random` para simular 10 tiradas de un dado y `math` para calcular la raíz cuadrada de la suma. Después usa `statistics` para la media y la mediana de las tiradas.

**14. Limpieza en cadena.** Escribe tres funciones que reciban un texto y devuelvan otro: quitar espacios, pasar a minúsculas y cambiar las tildes por vocales sin tilde. Guárdalas en una lista y aplícalas por orden a cada nombre de `["  JOSÉ ", "maría", " Íñigo"]`.

## Detecta el error

**15.**
```python
def saludar(saludo="Hola", nombre):
    return f"{saludo}, {nombre}"
```

**16.** Cada carrito debería empezar vacío.
```python
def nuevo_carrito(producto, carrito=[]):
    carrito.append(producto)
    return carrito

c1 = nuevo_carrito("pan")
c2 = nuevo_carrito("leche")
print(c2)              # se esperaba ['leche']
```

**17.**
```python
def cuenta_atras(n):
    print(n)
    cuenta_atras(n - 1)

cuenta_atras(3)
```

## Reto · Calculadora con funciones

**18.** Retoma la calculadora de la [lección 3](#python-03-control-ejercicios): un menú con 1. Sumar, 2. Restar, 3. Dividir, 4. Multiplicar y 5. Salir, que pide dos números, muestra el resultado y vuelve al menú hasta que el usuario elige salir. Ahora sepárala en funciones.

1. Una función por operación, como mínimo. ¿Qué otras partes podrías convertir en funciones? Por ejemplo, mostrar el menú o pedir los números.
2. Lleva las funciones de las operaciones a un módulo `calculadora_ops.py` e impórtalo desde el programa principal.
3. Usa `try`/`except` para que una división entre cero o un texto no numérico no detengan el programa.
4. *Extra:* guarda las operaciones en un diccionario `{"1": sumar, "2": restar, …}` y elimina el `if`/`elif` del menú.
