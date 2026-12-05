# Ejercicios · 6 · Archivos

## Repaso de las lecciones 4 y 5

**1.** Escribe una función `contar_vocales(texto)` que devuelva un diccionario con cuántas veces aparece cada vocal. Pruébala con una frase; en el nivel 3 la usarás con el Quijote.

**2.** Escribe una función que reciba un número y lance un `ValueError` si es negativo. Llámala desde un `try` que muestre el mensaje del error.

## Ejercicios de la lección

**3. Diario.** Pide al usuario una frase y añádela al final de `diario.txt`, en una línea nueva. Ejecútalo varias veces y comprueba que no se borra lo anterior. *Pista:* modo `"a"` y `"\n"` al final. ¿Qué pasaría con el modo `"w"`?

**4. Leer lo escrito.** Lee `diario.txt` e imprime cada línea precedida de su número: `1: …`, `2: …`. *Pista:* `enumerate(f, start=1)` y `strip()`.

**5. Numerar un archivo** (repaso, ejercicio 9). Lee `datos.txt` y escribe `datos_numerados.txt`, una versión en la que cada línea empieza con su número. *Pista:* puedes abrir los dos archivos en el mismo `with`, separados por una coma.

**6. Lectura segura.** Pide el nombre de un archivo y muestra cuántas líneas tiene. Si no existe, muestra un mensaje claro en vez de un error.

**7. Rutas.** Descarga [El Quijote en texto plano](https://www.gutenberg.org/ebooks/2000.txt.utf-8) (Proyecto Gutenberg, dominio público) y guárdalo como `quijote.txt` en la carpeta de tus scripts. Usa `os` para mostrar la carpeta de trabajo, construir con `os.path.join` la ruta a `quijote.txt` y comprobar si existe antes de abrirlo.

**8. Tamaño.** Cuenta las líneas, las palabras y los caracteres de `quijote.txt`. Hazlo recorriendo el archivo línea a línea, sin `read()`.

**9. ¿Cuántas veces?** Cuenta cuántas veces aparecen «Quijote», «Sancho» y «Dulcinea». Repite la cuenta sin distinguir mayúsculas de minúsculas. ¿Cambia el resultado?

**10. Primera aparición.** Imprime el número de la primera línea que contiene «Rocinante», junto con la línea. Sal del bucle en cuanto la encuentres.

**11. Extraer.** Escribe en `sancho.txt` todas las líneas que contienen «Sancho» y di cuántas son.

**12. Las palabras más frecuentes.** Construye un diccionario `{palabra: veces}` con todas las palabras del libro, en minúsculas y sin signos de puntuación. Muestra las 10 más frecuentes. *Pista:* `sorted(dic.items(), key=lambda par: par[1], reverse=True)`; `lambda` se ve en la lección 7. ¿Qué palabras salen? ¿Te dicen algo del libro?

**13. Vocales del Quijote.** Usa tu función del ejercicio 1 con el libro entero. ¿Qué vocal es la más frecuente?

**14. Notas en CSV.**
1. Con el módulo `csv`, crea `notas.csv` con las columnas `nombre` y `nota` y al menos cinco filas.
2. Léelo con `csv.DictReader` y calcula la nota media, la máxima y la mínima.
3. Escribe `aprobados.csv` solo con las filas cuya nota sea mayor o igual que 5.

**15. Con pandas.** Repite el ejercicio 14 con pandas (`read_csv`, un filtro y `to_csv`) y compara cuántas líneas ocupa cada versión. *(Adelanto del bloque de pandas.)*

## Detecta el error

**16.** Tras ejecutarlo dos veces, `registro.txt` debería tener dos líneas.
```python
with open("registro.txt", "w") as f:
    f.write("Programa ejecutado")
```

**17.**
```python
with open("numeros.txt", encoding="utf-8") as f:
    total = 0
    for linea in f:
        total = total + linea
print(total)
```

**18.** En Windows, el programa dice que el archivo no existe, aunque está ahí.
```python
f = open("C:\nuevos\temp\datos.txt")
```
