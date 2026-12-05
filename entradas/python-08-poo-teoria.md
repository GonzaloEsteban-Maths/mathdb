# Teoría · 8 · Programación orientada a objetos

## 1. Ya usabas objetos

McKinney lo dice al presentar el lenguaje: en Python **todo es un objeto**. Un número, una cadena, una lista o una función son objetos, y cada uno tiene **atributos** (datos) y **métodos** (funciones propias), a los que se accede con un punto: `"hola".upper()`, `lista.append(3)`, `(3.5).is_integer()`.

Hasta ahora has usado clases que otros han escrito: `str`, `list`, `dict`. La programación orientada a objetos (POO) consiste en escribir **las tuyas**: un tipo nuevo que junta unos datos con las operaciones que tienen sentido sobre ellos. Además, un objeto puede vigilar sus propios datos: si una cuenta se guarda en un diccionario, nada impide escribir `cuenta["saldo"] = -500`; una clase sí puede impedirlo.

## 2. Clases y objetos

Una **clase** es el molde; un **objeto** (o instancia) es cada cosa hecha con el molde.

**Ejemplo resuelto: una cuenta bancaria.**

```python
class Cuenta:                                    # 1
    def __init__(self, titular, saldo=0):        # 2
        self.titular = titular                   # 3
        self.saldo = saldo

    def ingresar(self, cantidad):                # 4
        if cantidad <= 0:
            raise ValueError("La cantidad debe ser positiva")
        self.saldo += cantidad

ana = Cuenta("Ana", 100)                         # 5
luis = Cuenta("Luis")
ana.ingresar(50)                                 # 6
print(ana.saldo, luis.saldo)                     # 150 0
```

1. Los nombres de clase se escriben en *CamelCase*: `Cuenta`, `CuentaAhorro`.
2. `__init__` es el **constructor**: se ejecuta automáticamente al crear cada objeto.
3. `self` es el objeto que se está creando o usando. `self.titular = titular` guarda el dato **en ese objeto**: cada cuenta tiene el suyo.
4. Un método es una función definida dentro de la clase. Su primer parámetro es siempre `self`.
5. Crear un objeto es llamar a la clase como si fuera una función. Python pasa `self` por su cuenta: solo se dan `titular` y `saldo`.
6. `ana.ingresar(50)` equivale a `Cuenta.ingresar(ana, 50)`: el objeto antes del punto se convierte en `self`.

> **Explícalo.** ¿Por qué `luis.saldo` sigue en 0 después de `ana.ingresar(50)`? ¿Dónde se guarda cada saldo?

**Ojo con este error.**

```python
class Cuenta:
    def __init__(self, titular, saldo=0):
        titular = titular          # falta self.
        saldo = saldo

c = Cuenta("Ana")
c.titular                          # AttributeError: 'Cuenta' object has no attribute 'titular'
```

Sin `self.`, son variables locales de `__init__` y desaparecen al terminar. Lo mismo pasa con los métodos: si olvidas `self` en la cabecera (`def ingresar(cantidad)`), la llamada da un `TypeError`.

**Atributos de clase.** Un atributo definido directamente en la clase, fuera de los métodos, es **compartido** por todos los objetos. Sirve para constantes o contadores comunes:

```python
class Cuenta:
    comision = 1.5          # la misma para todas las cuentas
```

## 3. Métodos especiales

Los métodos con doble guion bajo (*dunder*) hacen que tus objetos funcionen con la sintaxis de Python:

| Método | Se usa al hacer | Ejemplo |
|---|---|---|
| `__init__` | crear el objeto | `Cuenta("Ana")` |
| `__str__` | `print(obj)`, `str(obj)` | texto para el usuario |
| `__repr__` | mostrarlo en la consola o en una lista | texto para el programador |
| `__eq__`, `__lt__` | `==`, `<` (y por tanto `sorted`, `max`) | comparar cuentas por saldo |
| `__len__` | `len(obj)` | número de libros de una biblioteca |
| `__add__` | `obj1 + obj2` | sumar dos vectores |

```python
class Cuenta:
    def __init__(self, titular, saldo=0):
        self.titular, self.saldo = titular, saldo
    def __str__(self):
        return f"Cuenta de {self.titular}: {self.saldo:.2f} €"
    def __lt__(self, otra):
        return self.saldo < otra.saldo

cuentas = [Cuenta("Ana", 150), Cuenta("Luis", 80)]
print(max(cuentas))            # Cuenta de Ana: 150.00 €
```

> **Ahora tú.** Añade a la clase un `__eq__` para que dos cuentas sean iguales si tienen el mismo titular.
> ```python
>     def __eq__(self, otra):
>         return ___
> ```

## 4. Herencia

Una clase puede **heredar** de otra: recibe todos sus atributos y métodos, y añade o cambia los que necesite. Se usa cuando se puede decir «una X **es una** Y»: una cuenta de ahorro *es una* cuenta.

**Ejemplo resuelto.**

```python
class CuentaAhorro(Cuenta):                          # 1
    def __init__(self, titular, saldo=0, interes=0.02):
        super().__init__(titular, saldo)             # 2
        self.interes = interes                       # 3

    def aplicar_interes(self):                       # 4
        self.saldo += self.saldo * self.interes

    def __str__(self):                               # 5
        return super().__str__() + f" (ahorro al {self.interes:.0%})"
```

1. Entre paréntesis va la clase **madre**.
2. `super().__init__` ejecuta el constructor de la madre, que ya sabe guardar titular y saldo. No se repite código.
3. Después se añade lo que es propio de la hija.
4. Un método nuevo, que solo tienen las cuentas de ahorro.
5. Un método **sobrescrito**: sustituye al de la madre, y aun así puede usarlo con `super()`.

**Ojo con este error.** Si la hija define `__init__` y olvida llamar a `super().__init__`, sus objetos no tendrán `titular` ni `saldo`, y el primer método que los use dará `AttributeError`.

## 5. Polimorfismo y *duck typing*

**Polimorfismo** significa que objetos de clases distintas responden al mismo método, cada uno a su manera, y el código que los usa no necesita saber de qué clase son:

```python
class Perro:
    def hablar(self): return "Guau"

class Gato:
    def hablar(self): return "Miau"

for animal in [Perro(), Gato()]:
    print(animal.hablar())         # el bucle no pregunta qué animal es
```

Python lleva esta idea más lejos con el ***duck typing***, que McKinney explica así: no importa de qué tipo sea un objeto, sino que tenga los métodos que necesitas. «Si camina como un pato y grazna como un pato, es un pato.» Por eso `for` funciona con listas, cadenas, archivos y generadores: todos saben dar su siguiente elemento.

## 6. Encapsulamiento

Encapsular es controlar cómo se accede a los datos de un objeto. Python no tiene atributos privados de verdad, sino convenios:

- `_saldo` (un guion bajo): «interno, no lo toques desde fuera». Es solo un aviso.
- `__saldo` (dos guiones): Python le cambia el nombre (`_Cuenta__saldo`) para que no se pueda usar por accidente.

La forma idiomática de exponer un dato protegido es `@property`: se lee como un atributo, pero detrás hay un método que puede validar.

```python
class Cuenta:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self._saldo = saldo

    @property
    def saldo(self):              # se lee: c.saldo, sin paréntesis
        return self._saldo

c = Cuenta("Ana", 100)
c.saldo                           # 100
c.saldo = -500                    # AttributeError: no se puede asignar
```

El saldo solo puede cambiar con `ingresar` y `retirar`, que comprueban las cantidades.

## 7. Abstracción

Una **clase abstracta** define qué métodos deben tener sus hijas, sin implementarlos. No se pueden crear objetos de ella, solo de sus hijas:

```python
from abc import ABC, abstractmethod
from math import pi

class Figura(ABC):
    @abstractmethod
    def area(self): ...

    def describir(self):                     # método normal, heredado por todas
        print(f"{type(self).__name__} de área {self.area():.2f}")

class Circulo(Figura):
    def __init__(self, r): self.r = r
    def area(self): return pi * self.r ** 2

Circulo(1).describir()        # Circulo de área 3.14
Figura()                      # TypeError: Can't instantiate abstract class Figura…
```

Si una hija olvida implementar `area`, el error salta al crear el objeto, no mucho después, en mitad de un cálculo.

## Comprueba lo que sabes

1. ¿Qué diferencia hay entre una clase y un objeto?
2. ¿Qué es `self` y por qué no se pasa al llamar a un método?
3. ¿Qué método especial necesitas para que `sorted(cuentas)` funcione?
4. ¿Cuándo tiene sentido la herencia? Pon un ejemplo en el que **no** lo tenga.
5. ¿Para qué sirve `@property`?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 2.3: «Everything is an object», «Attributes and methods» y «Duck typing». El libro no profundiza en POO, pero explica por qué pandas y NumPy son tan cómodos de usar: sus `DataFrame` y `array` son objetos con cientos de métodos. Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-basics.html).
- [Tutorial oficial de Python, cap. 9](https://docs.python.org/es/3/tutorial/classes.html): clases, en español.
