# Teoría · 6 · Archivos

## 1. Texto y bytes

Un archivo es una secuencia de **bytes** guardada en disco. Un archivo **de texto** (`.txt`, `.csv`, `.json`, `.py`) es uno cuyos bytes representan caracteres según una **codificación**. La más usada hoy es **UTF-8**, que representa tildes y eñes con dos bytes.

Si se lee un archivo con una codificación distinta de la que se usó al escribirlo, aparecen caracteres extraños como `Ã©` en lugar de `é`. En Windows, Python no siempre usa UTF-8 por defecto. Por eso conviene escribir siempre `encoding="utf-8"`.

## 2. Abrir, leer y cerrar

`open(ruta, modo, encoding=…)` devuelve un objeto archivo. McKinney recomienda abrirlo siempre con `with`, que lo **cierra solo** al salir del bloque, aunque haya un error en medio.

| Modo | Si el archivo existe | Si no existe |
|---|---|---|
| `"r"` leer (por defecto) | lo lee | `FileNotFoundError` |
| `"w"` escribir | **lo vacía** y escribe | lo crea |
| `"a"` añadir | escribe al final | lo crea |
| `"x"` crear | `FileExistsError` | lo crea |
| `"rb"`, `"wb"` | igual, pero en bytes (imágenes, binarios) | |

**Tres formas de leer.**

```python
with open("notas.txt", encoding="utf-8") as f:
    todo = f.read()          # una sola cadena con todo el archivo

with open("notas.txt", encoding="utf-8") as f:
    lineas = f.readlines()   # lista de líneas, cada una con su "\n"

with open("notas.txt", encoding="utf-8") as f:
    for linea in f:          # una línea en cada vuelta
        print(linea.strip())
```

La tercera es la mejor para archivos grandes: no carga el archivo entero en memoria, sino una línea cada vez. Un archivo de varios gigas se procesa igual que uno pequeño.

**Ejemplo resuelto: media de un archivo de notas.** El archivo `notas.txt` tiene una nota por línea, y puede tener líneas vacías al final.

```python
total = 0
cuantas = 0
with open("notas.txt", encoding="utf-8") as f:   # 1
    for linea in f:
        linea = linea.strip()                     # 2
        if not linea:                             # 3
            continue
        total += float(linea)                     # 4
        cuantas += 1
print(f"Media de {cuantas} notas: {total / cuantas:.2f}")
```

1. Con `with` no hace falta `f.close()`. El cálculo de la media va fuera del bloque porque ya no necesita el archivo.
2. Cada línea llega con su salto `"\n"`. `float("7.5\n")` funcionaría, pero `strip()` deja el dato limpio para cualquier otra operación.
3. Una línea vacía queda como `""` tras el `strip()`, y `""` es falso. `continue` la salta.
4. Lo leído de un archivo es siempre **texto**: hay que convertirlo, igual que con `input()`.

> **Explícalo.** ¿Qué error saldría sin el paso 3 si el archivo termina con una línea vacía? ¿En qué línea?

## 3. Escribir

```python
with open("informe.txt", "w", encoding="utf-8") as f:
    f.write("Informe de ventas\n")          # write no añade el salto de línea
    for producto, unidades in [("pan", 30), ("leche", 12)]:
        f.write(f"{producto}: {unidades}\n")
```

`write` recibe **una cadena**: los números se convierten antes, por ejemplo con una *f-string*. Y no añade `"\n"`: si lo olvidas, todo queda en una línea.

**Ojo con este error.**

```python
with open("diario.txt", "w", encoding="utf-8") as f:
    f.write("Entrada de hoy\n")
```

Ejecutado cada día, el diario solo guarda la última entrada: `"w"` **vacía** el archivo al abrirlo. Para ir acumulando se usa `"a"`. Antes de abrir con `"w"`, pregúntate siempre: ¿me importa lo que hay dentro?

> **Ahora tú.** Completa el programa para copiar en `largas.txt` solo las líneas de `texto.txt` con más de 40 caracteres.
> ```python
> with open("texto.txt", encoding="utf-8") as origen, \
>      open("largas.txt", ___, encoding="utf-8") as destino:
>     for linea in origen:
>         if ___:
>             destino.write(___)
> ```

## 4. Rutas

Una ruta **relativa** (`"datos/notas.txt"`) se busca desde la carpeta de trabajo, que no siempre es la del script: depende de desde dónde se ejecute. Si un archivo «no existe» pero lo estás viendo, comprueba primero la carpeta de trabajo con `os.getcwd()`.

```python
import os

os.getcwd()                                  # carpeta de trabajo
ruta = os.path.join("datos", "notas.txt")    # une con el separador del sistema
os.path.exists(ruta)                         # ¿existe?
os.listdir("datos")                          # contenido de la carpeta
```

En Windows, las barras invertidas de una ruta escrita a mano dan problemas porque `\n` o `\t` son caracteres especiales. Usa `os.path.join`, barras normales (`"C:/datos/notas.txt"`) o una cadena *raw*: `r"C:\datos\notas.txt"`.

## 5. Archivos CSV

Un CSV es una tabla en texto: una fila por línea y las columnas separadas por comas (o por punto y coma, en la configuración española de Excel). Podrías leerlo con `split(",")`, pero se rompe en cuanto un campo contiene una coma, como `"García, Ana"`. El módulo `csv` resuelve esos casos.

**Ejemplo resuelto: leer y filtrar una tabla.**

```python
import csv

with open("alumnos.csv", encoding="utf-8", newline="") as f:
    lector = csv.DictReader(f)               # 1
    aprobados = []
    for fila in lector:                      # 2
        if float(fila["nota"]) >= 5:         # 3
            aprobados.append(fila)

with open("aprobados.csv", "w", encoding="utf-8", newline="") as f:
    escritor = csv.DictWriter(f, fieldnames=["nombre", "nota"])
    escritor.writeheader()                   # 4
    escritor.writerows(aprobados)
```

1. `DictReader` usa la primera fila como cabecera y devuelve cada fila como un **diccionario** (lección 2).
2. Las filas se leen de una en una, igual que las líneas.
3. Los valores llegan como texto: hay que convertir la nota antes de compararla.
4. Al escribir con `DictWriter` se escribe primero la cabecera. `newline=""` evita en Windows una línea en blanco entre filas.

Para tablas grandes o análisis, en el bloque de pandas verás que `pd.read_csv("alumnos.csv")` hace todo esto en una línea. Es lo que McKinney usa en el resto de su libro.

## Comprueba lo que sabes

1. ¿Qué modo usarías para un archivo de registro (*log*) al que se añade una línea cada vez que se ejecuta un programa?
2. ¿Por qué `for linea in f` es mejor que `f.read()` para un archivo de 5 GB?
3. ¿Qué tipo tiene el valor que lees de un archivo, aunque sea un número?
4. ¿Qué pasa si olvidas el `"\n"` en `write`?
5. ¿Por qué no basta `split(",")` para leer cualquier CSV?

## Para saber más

- W. McKinney, *Python for Data Analysis*, 3.ª ed., apartado 3.3 «Files and the Operating System», con la tabla completa de modos y métodos de los archivos y la diferencia entre texto y bytes. Edición abierta en [wesmckinney.com/book](https://wesmckinney.com/book/python-builtin.html).
- [Tutorial oficial de Python, cap. 7.2](https://docs.python.org/es/3/tutorial/inputoutput.html#reading-and-writing-files): leer y escribir archivos, en español. [Documentación del módulo `csv`](https://docs.python.org/es/3/library/csv.html).
