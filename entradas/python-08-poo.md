<!-- etiquetas: programación, programación orientada a objetos -->

# 8 · Programación orientada a objetos

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Clases y objetos: atributos, métodos y métodos mágicos, y los cuatro pilares de la POO, que son **herencia, polimorfismo, encapsulamiento y abstracción**. Lo ilustra una pequeña granja de animales. Es la última sesión del bloque (**2-3 horas**), y su hoja incluye un repaso de todo el curso.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-08-poo-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-08-poo/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-08-poo-ejercicios) | Ejercicios de POO y repaso final |
| [Ejercicios (PDF)](entradas/python-08-poo/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## Clases y objetos

La **programación orientada a objetos** organiza el código en torno a objetos que reúnen **datos** (atributos) y **comportamiento** (métodos).

- **Clase**: la plantilla o el molde.
- **Objeto** (o instancia): cada elemento concreto creado a partir de la clase.

Sus ventajas son la modularidad, la reutilización del código y la abstracción.

```python
class Persona:
    especie = "Humano"                     # atributo de clase: compartido

    def __init__(self, nombre, edad):      # constructor
        self.nombre = nombre               # atributos de instancia
        self.edad = edad

    def presentarse(self):                 # método
        print(f"Hola, me llamo {self.nombre} y tengo {self.edad} años")

    def cumplir_anos(self):
        self.edad += 1

persona_1 = Persona("Dani", 29)
persona_2 = Persona("Nahikari", 18)
persona_1.presentarse()
persona_2.cumplir_anos()
```

`self` es el propio objeto: con `self.nombre` cada instancia guarda y consulta **sus** datos. Python lo pasa automáticamente al llamar a un método; por eso `presentarse()` se llama sin argumentos.

## Métodos mágicos

Son los métodos con dos guiones bajos delante y detrás, como `__init__`. No se llaman directamente: Python los invoca cuando hacemos operaciones comunes con el objeto.

| Método | Se invoca al… |
|---|---|
| `__init__` | crear el objeto |
| `__str__` | hacer `print(objeto)` o `str(objeto)`. Debe devolver una cadena |
| `__eq__`, `__lt__`, `__gt__` | comparar con `==`, `<` o `>` |
| `__len__`, `__add__`… | usar `len()`, `+`… |

```python
class Rectangulo:
    def __init__(self, altura, anchura):
        self.altura = altura
        self.anchura = anchura

    def __str__(self):
        return f"Rectángulo({self.altura}, {self.anchura})"

    def __lt__(self, otro):                # menor si tiene menos área
        return self.altura * self.anchura < otro.altura * otro.anchura

r1, r2 = Rectangulo(2, 3), Rectangulo(4, 5)
print(r1)              # Rectángulo(2, 3)
r1 < r2                # True
min(r1, r2)            # min() y max() usan estas comparaciones
```

## Herencia

Una clase **hija** hereda los atributos y métodos de una clase **padre**. Además, puede **sobrescribir** los métodos del padre y definir otros nuevos.

```python
class Mamifero:
    def __init__(self, comestible):
        self.patas = 4
        self.cola = True
        if isinstance(comestible, bool):
            self.comestible = comestible
        else:
            raise TypeError("Comestible tiene que ser booleano")

    def correr(self):
        print("Este animal corre")

    def me_lo_como(self):
        if self.comestible:
            print("Te has comido un mamífero")
        else:
            print("No puedes comerte este animal")

class Animal_de_granja(Mamifero):          # hereda de Mamifero
    def __init__(self, comestible):
        super().__init__(comestible)       # reutiliza el __init__ del padre
        self.en_choza = False              # y añade un atributo nuevo

    def guardar_en_choza(self):            # método nuevo
        self.en_choza = True

    def me_lo_como(self):                  # método sobrescrito
        if self.comestible:
            print("Te has comido un animal de granja")
        else:
            print("No puedes comerte este animal")

cerdo = Animal_de_granja(True)
cerdo.correr()          # heredado del padre
cerdo.me_lo_como()      # versión de la hija
```

`super()` se refiere a la clase padre. Llamar a `super().__init__(...)` evita repetir la inicialización que ya hace el padre. Una nieta, como `Animal_domestico(Animal_de_granja)`, puede fijar valores al llamar a su padre: por ejemplo, `super().__init__(False)` hace que ningún animal doméstico sea comestible.

## Polimorfismo

Clases distintas tienen métodos **con el mismo nombre** que hacen tareas equivalentes, cada una a su manera. Así podemos tratar a todos los objetos por igual sin preguntar de qué clase son:

```python
class Perro(Mamifero):
    def hablar(self):
        print("¡Guau!")

class Gato(Mamifero):
    def hablar(self):
        print("¡Miau!")

for animal in [Perro(False), Gato(False)]:
    animal.hablar()     # cada uno responde según su clase
```

## Encapsulamiento

Protege los datos de un objeto. En lugar de modificarlos directamente desde fuera, se accede a ellos con métodos que controlan qué se puede hacer.

| Nombre | Acceso | En Python |
|---|---|---|
| `self.nombre` | Público | Desde cualquier sitio |
| `self._nombre` | Protegido | Convención: solo la clase y sus hijas |
| `self.__nombre` | Privado | Python le cambia el nombre y no es accesible desde fuera |

Con `@property` y `@nombre.setter` se accede al dato **como si fuera un atributo**, pero en realidad pasa por métodos que lo validan:

```python
class Persona:
    def __init__(self, nombre, edad):
        self.nombre = nombre
        self.__edad = edad                 # privado

    @property
    def edad(self):                        # lectura: persona.edad
        return self.__edad

    @edad.setter
    def edad(self, valor):                 # escritura: persona.edad = 30
        if valor < 0 or valor > 120:
            raise ValueError("La edad no puede ser negativa ni mayor que 120")
        self.__edad = valor

vigilante = Persona("Pedro", 38)
vigilante.edad = 39        # pasa por el setter
vigilante.edad = 130       # ValueError
```

## Abstracción

Una **clase abstracta** reúne código que usarán sus hijas, pero no está pensada para crear objetos propios. Para impedirlo, la clase debe heredar de `ABC` y tener al menos un método marcado con `@abstractmethod`. Además, obliga a sus hijas a implementar ese método.

```python
from abc import ABC, abstractmethod

class Animal(ABC):
    def __init__(self, nombre):
        self.nombre = nombre

    @abstractmethod
    def hacer_sonido(self):
        pass

    def comer(self, comida):
        print(f"{self.nombre} está comiendo {comida}")

class Vaca(Animal):
    def hacer_sonido(self):
        print("¡Muu!")

# Animal("x")    # TypeError: no se puede instanciar
Vaca("Lola").hacer_sonido()
```

## Resumen

- Una clase es la plantilla; cada objeto, una instancia con sus propios atributos. `__init__` los inicializa y `self` es el propio objeto.
- Los métodos mágicos (`__str__`, `__eq__`, `__lt__`…) definen cómo responde el objeto a `print`, a las comparaciones o a los operadores.
- **Herencia**: la hija reutiliza y amplía al padre, con `super()`. **Polimorfismo**: el mismo método con distinto comportamiento en cada clase.
- **Encapsulamiento**: `__atributo` y `@property` protegen los datos. **Abstracción**: `ABC` y `@abstractmethod` definen clases que solo sirven de base.

**[Hoja de teoría →](#python-08-poo-teoria)** · **[Hoja de ejercicios →](#python-08-poo-ejercicios)** · Anterior: [7 · Programación funcional](#python-07-funcional) · Volver al principio: [1 · Primeros pasos](#python-01-primeros-pasos)
