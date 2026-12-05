# Plantillas de las tres páginas de una lección

Modelo real: el curso «Introducción a Python», `entradas/python-01-primeros-pasos*.md`. Ábrelo antes de escribir: enseña el tono y la extensión mejor que cualquier descripción.

## 1. Página de la lección: `entradas/<id>.md`

Es el **resumen** que aparece en el menú, y la puerta a las hojas. Sigue el formato de `migrar-drive`.

```markdown
<!-- etiquetas: programación, python básico, cadenas -->

# 1 · Primeros pasos y strings

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/<id-carpeta>)*

Un párrafo: qué se aprende y la duración de la sesión (**2-3 horas**).

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#<id>-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/<id>/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#<id>-ejercicios) | <de qué van los ejercicios, en una línea> |
| [Ejercicios (PDF)](entradas/<id>/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## <Apartados breves de resumen, con algún bloque de código>

## Resumen

- 3-5 viñetas.

**[Hoja de teoría →](#<id>-teoria)** · **[Hoja de ejercicios →](#<id>-ejercicios)** · Anterior: [..](#..) · Siguiente: [..](#..)
```

`Materiales` enlaza a las hojas y a sus PDF, **no** a los pptx y docx de Drive: los alumnos no tienen acceso a ese Drive, y las hojas ya los sustituyen. La única referencia a Drive es la carpeta en la línea de metadatos.

## 2. Hoja de teoría: `entradas/<id>-teoria.md`

Material didáctico propio, no el resumen ampliado. Tras el título va **directamente** el primer apartado: el usuario pidió quitar todo lo que había en medio (línea de fuentes, «Al terminar esta hoja sabrás», «Cómo usar esta hoja», «Antes de empezar») y también el pie de navegación.

````markdown
# Teoría · 1 · Primeros pasos y strings

## 1. Un programa es una lista de instrucciones

Idea explicada en prosa, con el *porqué*. Aquí entran las ideas del libro de referencia
(«McKinney lo resume así: asignar es *ligar* un nombre a un objeto»).

**Ejemplo resuelto: separar un código de producto.**

```python
codigo = "ES-2026-0042"
pais = codigo[:2]        # "ES"
anio = codigo[3:7]       # "2026"
```

1. Por qué se hace el primer paso (el razonamiento experto, no lo que ya se lee en el código).
2. Por qué el segundo. Aquí suele vivir el error típico.

> **Explícalo.** Pregunta que obliga a razonar sobre un paso: «¿por qué `codigo[::-1]` da la cadena al revés?».

**Ojo con este error.**

```python
nombre = "ana"
nombre[0] = "A"          # TypeError: ...
```

Qué está mal, por qué pasa y cómo se arregla.

> **Ahora tú.** Ejercicio a medio hacer, con huecos `___`.
> ```python
> minutos = ___
> ```

## 2. …

## Comprueba lo que sabes

1. 4-5 preguntas cortas para responder sin ejecutar nada.

## Para saber más

- Libro de referencia, apartado concreto, con enlace a su edición **abierta** si la hay (nunca al PDF del Drive).
- Documentación oficial en español.
````

Notas:
- «Ejemplo resuelto», «Ojo con este error» van en **negrita**, no como `###`: con subtítulos, el índice lateral se llena de «Ejemplo resuelto» repetidos.
- No todos los apartados necesitan las cuatro piezas. Un apartado corto puede tener solo la idea y un ejemplo. Lo importante es que cada idea difícil tenga un ejemplo resuelto con razonamiento y un error típico.
- Tablas para comparar (tipos, modos, métodos), y como mucho un diagrama propio del usuario.

## 3. Hoja de ejercicios: `entradas/<id>-ejercicios.md`

**Solo enunciados.** El usuario la quiere limpia, como una hoja de examen: sin línea de fuentes tras el título, sin «Cómo trabajar esta hoja», sin enlace de descarga, sin encabezados de nivel, sin frases de introducción bajo cada sección y sin pie de navegación.

````markdown
# Ejercicios · 2 · Estructuras de datos

## Repaso de la lección 1

**1.** Con `linea = "Ana;García;34;Bilbao"`, obtén con `split()` …

## Ejercicios de la lección

**2. Listas.**
1. Crea una lista con al menos 5 elementos de tipos distintos.
2. Añade un elemento al final … *Pista:* `append` e `insert`.

**3. Tuplas.** …

(… de más fácil a más difícil: con pista, sin pista, combinando ideas …)

## Detecta el error

**16.**
```python
compra = ["pan", "leche"]
compra = compra.append("huevos")
print(len(compra))
```

**18.** No da error, pero la profesora se lleva una sorpresa.
```python
…
```

## ¿Qué estructura?

**19.** Para cada caso, elige lista, tupla, diccionario o conjunto, y justifica …

## Reto · <nombre>

**20.** …
````

Notas:
- Numeración continua en toda la hoja (1, 2, 3…), en negrita, con título corto cuando ayude: `**4. Tu nombre.**`.
- «Ejercicios de la lección» solo existe para separar el repaso; en la lección 1, sin repaso, los ejercicios van directamente tras el título.
- El título de la sección *es* el enunciado común («Detecta el error»). Una frase propia de un ejercicio concreto («No da error, pero…») sí va, dentro de ese ejercicio.
- Sin soluciones.
