<!-- etiquetas: programación, archivos, manejo de errores -->

# 6 · Archivos

*Septiembre 2026 · Docencia Laner · Data Engineering 26-27 · Módulo 6 · [Carpeta en Drive](https://drive.google.com/drive/folders/1fnxq-ec8nsFVTtfOeDK9TA8sQcJmeydl)*

Cómo guardar y recuperar datos en disco: abrir, leer y escribir archivos de texto, construir rutas sin errores, usar `with` para que el archivo se cierre solo, el modo binario, los CSV y un primer contacto con **pandas**. Sesión de **2-3 horas**, con *El Quijote* como texto de prácticas.

## Materiales

| Material | Qué es |
|---|---|
| [Hoja de teoría](#python-06-archivos-teoria) | Explicación completa con ejemplos resueltos, errores frecuentes y preguntas para comprobar lo aprendido |
| [Teoría (PDF)](entradas/python-06-archivos/teoria.pdf) | La hoja de teoría, para descargar o imprimir |
| [Hoja de ejercicios](#python-06-archivos-ejercicios) | Lectura, escritura, CSV y análisis de *El Quijote* |
| [Ejercicios (PDF)](entradas/python-06-archivos/ejercicios.pdf) | La hoja de ejercicios, para descargar o imprimir |

## ¿Qué es un fichero?

Un espacio en disco que guarda datos. Hay dos grandes tipos:

- **De texto**: `.txt`, `.csv`, `.json`… Se leen como cadenas.
- **Binarios**: imágenes, vídeos, ejecutables… Se leen como `bytes`.

## Abrir un fichero: open()

`open(ruta, modo)` devuelve un objeto archivo. Al terminar hay que cerrarlo con `close()`.

| Modo | Qué hace |
|---|---|
| `"r"` | Lectura (por defecto). Error si no existe |
| `"w"` | Escritura. Crea el archivo o **borra** su contenido si ya existía |
| `"a"` | Añadir al final. Lo crea si no existe |
| `"x"` | Crear. Error si ya existe |
| `"b"` | Binario, junto a otro modo: `"rb"`, `"wb"` |

Para textos con tildes, conviene indicar la codificación: `open(ruta, "r", encoding="utf-8")`.

## Rutas

Una ruta puede ser **relativa** (desde la carpeta de trabajo: `"datos.txt"`, `"archivos/datos.txt"`) o **absoluta** (desde la raíz del disco). En Windows, las barras invertidas de una ruta absoluta dan problemas dentro de una cadena: usa una cadena *raw* (`r"C:\carpeta\datos.txt"`) o barras normales.

El módulo `os` construye y comprueba rutas de forma segura en cualquier sistema operativo:

```python
import os

os.getcwd()                              # carpeta de trabajo actual
ruta = os.path.join("archivos", "datos.txt")
os.path.exists(ruta)                     # True o False
```

## Leer

```python
f = open("archivos/datos.txt", "r", encoding="utf-8")
contenido = f.read()            # todo el archivo en una cadena
f.close()

f = open("archivos/datos.txt", "r", encoding="utf-8")
for linea in f:                 # línea a línea: no carga todo en memoria
    print(linea.strip())        # strip() quita el salto de línea final
f.close()
```

También existen `f.readline()`, que lee una sola línea, y `f.readlines()`, que devuelve una lista con todas.

## Escribir

```python
f = open("salida.txt", "w", encoding="utf-8")   # sobrescribe
f.write("Primera línea\n")    # el \n hay que ponerlo a mano
f.close()

f = open("salida.txt", "a", encoding="utf-8")   # añade al final
f.write("Segunda línea\n")
f.close()
```

## with: el archivo se cierra solo

Con `with`, el archivo se cierra automáticamente al salir del bloque, aunque haya un error. Es **la forma recomendada**:

```python
with open("salida.txt", "r", encoding="utf-8") as f:
    contenido = f.read()
# aquí el archivo ya está cerrado
print(contenido)
```

## Errores al trabajar con archivos

Combina `with` con `try / except` para responder a los fallos habituales:

```python
try:
    with open("no_existe.txt", "r") as f:
        print(f.read())
except FileNotFoundError:
    print("El fichero no existe.")
except PermissionError:
    print("Sin permisos para leer el fichero.")
```

## Modo binario

Para archivos que no son texto, como imágenes, se lee y se escribe en bytes:

```python
with open("foto.png", "rb") as origen:
    datos = origen.read()

with open("copia.png", "wb") as destino:
    destino.write(datos)          # copia exacta de la imagen
```

## Ficheros CSV

Un CSV (*comma-separated values*) guarda una tabla: una fila por línea y las columnas separadas por comas. El módulo `csv` se encarga de los detalles, como las comas que aparecen dentro de un texto:

```python
import csv

with open("alumnos.csv", "w", newline="", encoding="utf-8") as f:
    escritor = csv.writer(f)
    escritor.writerow(["nombre", "nota"])
    escritor.writerow(["Ana", 9])
    escritor.writerow(["Luis", 7])

with open("alumnos.csv", "r", encoding="utf-8") as f:
    for fila in csv.reader(f):
        print(fila)               # ['nombre', 'nota'], ['Ana', '9']…
```

`newline=""` evita que en Windows aparezcan líneas en blanco entre filas.

## Apóyate en librerías: pandas

Programar toda la lógica de lectura y tratamiento de datos a mano es lento y propenso a errores. Para datos tabulares lo habitual es usar **pandas**: lee y escribe CSV, Excel o JSON con una línea, filtra, agrega y calcula estadísticas, y funciona bien con volúmenes grandes.

```python
import pandas as pd

df = pd.read_csv("alumnos.csv")
df.head()                          # primeras filas
aprobados = df[df["nota"] >= 8]    # filtrar
df["nota"].mean()                  # media
df.to_csv("copia.csv", index=False)
```

Pandas tiene su propio bloque más adelante en el curso. Aquí basta con saber que existe y para qué sirve.

## Resumen

- `open(ruta, modo)`: `r` lee, `w` sobrescribe, `a` añade, `x` crea y `b` trabaja en binario.
- `with open(...) as f:` cierra el archivo solo. Úsalo siempre.
- Recorre el archivo línea a línea si es grande; `strip()` quita los saltos de línea.
- `os.path.join` y `os.path.exists` hacen las rutas seguras; `csv` y `pandas` leen datos tabulares.

**[Hoja de teoría →](#python-06-archivos-teoria)** · **[Hoja de ejercicios →](#python-06-archivos-ejercicios)** · Anterior: [5 · Funciones II y módulos](#python-05-funciones-modulos) · Siguiente: [7 · Programación funcional](#python-07-funcional)
