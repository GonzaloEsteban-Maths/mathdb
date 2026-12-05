# Ejercicios · 8 · Programación orientada a objetos y repaso

**1. Punto.** Crea una clase `Punto` con atributos `x` e `y`, y un método `distancia_origen()` que devuelva $\sqrt{x^2 + y^2}$. Crea tres puntos y muestra la distancia de cada uno. *Pista:* no olvides `self` en la cabecera de cada método ni delante de cada atributo.

**2. Imprimir un punto.** Añade a `Punto` un `__str__` para que `print(p)` muestre `(3, 4)`.

**3. Cuenta bancaria.** Crea una clase `CuentaBancaria` con los atributos `titular` y `saldo` (por defecto, 0) y los métodos `ingresar(cantidad)` y `retirar(cantidad)`. `retirar` no debe permitir que el saldo quede negativo: en ese caso, lanza un `ValueError`. Crea dos cuentas, haz varias operaciones y captura el error de una retirada imposible.

**4. Imprimir y comparar.** Añade un `__str__` que muestre «Cuenta de [titular]: [saldo] €» y un `__lt__` que compare las cuentas por saldo. Usa `max()` y `sorted()` con una lista de cuentas.

**5. Atributo de clase.** Añade un atributo de clase `numero_cuentas` que cuente cuántas cuentas se han creado. ¿Desde qué método hay que incrementarlo? ¿Por qué no sirve `self.numero_cuentas += 1`?

**6. Encapsulamiento.** Haz privado el saldo (`_saldo`) y exponlo con `@property`, de modo que se pueda leer `cuenta.saldo` pero no asignarle un valor. Comprueba qué ocurre si lo intentas.

**7. Herencia.** Crea `CuentaAhorro`, que herede de `CuentaBancaria` y tenga además un `interes` anual. Usa `super().__init__()` y añade `aplicar_interes()`. Sobrescribe `__str__` para que muestre también el interés.

**8. Polimorfismo.** Crea las clases `Perro`, `Gato`, `Vaca` y `Gallo`, todas con un método `hablar()`. Mete un objeto de cada una en una lista y haz que todos hablen con un solo bucle.

**9. Abstracción.** Crea una clase abstracta `Figura` con un método abstracto `area()` y un método normal `describir()`. Implementa `Rectangulo`, `Triangulo` y `Circulo`. Comprueba que no se puede crear una `Figura` y qué pasa si una hija no implementa `area()`.

**10. Ordenar figuras.** Crea una lista con figuras de los tres tipos y ordénala por área de dos formas: con `sorted(..., key=lambda f: f.area())` y añadiendo `__lt__` a `Figura`. ¿En qué clase basta con escribir `__lt__` para que funcione con todas?

## Detecta el error

**11.**
```python
class Producto:
    def __init__(self, nombre, precio):
        nombre = nombre
        precio = precio

p = Producto("pan", 1.1)
print(p.nombre)
```

**12.**
```python
class Contador:
    def __init__(self):
        self.valor = 0
    def sumar():
        self.valor += 1

c = Contador()
c.sumar()
```

**13.** Al imprimir una cuenta de ahorro sale un `AttributeError`.
```python
class CuentaAhorro(CuentaBancaria):
    def __init__(self, titular, interes):
        self.interes = interes
```

## Repaso del bloque

**14. Rectángulo.** Escribe una función que pida el ancho y la altura de un rectángulo y muestre su área y su perímetro. Si el usuario escribe algo que no es un número, vuelve a pedirlo.

**15. Promedio.** Escribe una función que reciba una lista de números y devuelva su promedio. Valida que la lista tenga al menos un número.

**16. Contar una palabra.** Pide una frase y una palabra y cuenta cuántas veces aparece la palabra en la frase, sin distinguir mayúsculas de minúsculas.

**17. Intercambiar una tupla.** Escribe una función que reciba una tupla de dos elementos y devuelva otra con los valores intercambiados: `(5, 10)` → `(10, 5)`.

**18. Divisores.** Pide un entero positivo e imprime todos sus divisores, primero con un bucle y después con una comprensión.

**19. Pares de una lista.** Escribe una función que devuelva una lista nueva solo con los pares de otra. Hazlo con `for` e `if`, después con una comprensión y por último con `filter`.

**20. Suma de un diccionario.** Calcula la suma de todos los valores de un diccionario cuyos valores sean números.

*Los ejercicios 9 (archivos) y 10 (generadores) del documento de repaso están en las hojas de las lecciones [6](#python-06-archivos-ejercicios) y [7](#python-07-funcional-ejercicios).*

## Reto final · Biblioteca

**21.** Junta todo lo aprendido en un pequeño programa de gestión de una biblioteca.
1. Una clase `Libro` con título, autor, año y si está prestado, y un `__str__`.
2. Una clase `Biblioteca` que guarde los libros en una lista y tenga métodos para añadir, prestar, devolver y buscar por autor. Prestar un libro que ya está prestado debe lanzar una excepción, y el programa debe capturarla.
3. Un `__len__` en `Biblioteca` que devuelva el número de libros.
4. Un menú en bucle, como el de la calculadora, para usar la biblioteca desde la consola.
5. *Extra:* guarda los libros en `biblioteca.csv` al salir y cárgalos al empezar.
