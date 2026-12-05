# Ejercicios · 2 · Estructuras de datos

## Repaso de la lección 1

**1.** Con `linea = "Ana;García;34;Bilbao"`, obtén con `split()` una lista con los cuatro datos y muestra: «Ana García (34) vive en Bilbao». ¿De qué tipo es el 34 que obtienes?

## Ejercicios de la lección

**2. Listas.**
1. Crea una lista con al menos 5 elementos de tipos distintos.
2. Añade un elemento al final e inserta otro en la segunda posición. *Pista:* `append` e `insert`; la segunda posición es el índice 1.
3. Elimina el último elemento y muestra el tercero.
4. Clona la lista con `copy()`, modifica un elemento de la copia y comprueba que la original no cambia.

**3. Tuplas.**
1. Crea una tupla con 5 elementos y muestra el primero y el último.
2. Intenta modificar el segundo. ¿Qué ocurre y por qué?
3. Desempaqueta los tres primeros en tres variables. *Pista:* `a, b, c, *resto = tupla`.

**4. Diccionarios.**
1. Crea un diccionario con tres pares clave-valor: claves de texto y valores de tipos distintos.
2. Añade un par, modifica el valor de una clave y elimina otra.
3. Consulta una clave que no existe con `.get()` de forma que no dé error.

**5. Conjuntos.**
1. Crea un conjunto con al menos 5 elementos y añade uno nuevo.
2. Intenta añadir un elemento repetido. ¿Qué sucede?
3. Crea un segundo conjunto con elementos en común y calcula la unión, la intersección y la diferencia. *Pista:* `|`, `&`, `-`.

**6. Sin duplicados.** Dada una lista con elementos repetidos, quita los duplicados, ordena el resultado y vuelve a convertirlo en lista. ¿Se conserva el orden original?

**7. Nombres.** Crea una lista de nombres y conviértela en una sola cadena con los nombres separados por comas.

**8. Diferencia simétrica.** Con dos conjuntos, obtén los elementos que están en uno de los dos pero no en ambos. Hazlo de dos maneras: con un operador y combinando unión, intersección y diferencia.

**9. Cursos.** Tienes los usuarios que han completado tres cursos. Crea un conjunto por curso y calcula:
1. los que han completado **todos** los cursos;
2. los que han completado **al menos uno**;
3. los que **solo** han hecho el primero.

**10. Expediente.** Crea un diccionario con los datos de un estudiante: nombre, edad y un diccionario con sus notas por asignatura. Añade una asignatura con su nota y modifica la nota de otra. Muestra la nota de una asignatura concreta con una sola expresión.

**11. Biblioteca.** Crea una lista de diccionarios en la que cada uno sea un libro, con las claves `titulo`, `autor` y `anio`. Añade un libro nuevo y muestra el autor del segundo libro.

**12. Tupla anidada.**
1. Crea una tupla con tipos mezclados que incluya otra tupla y accede al primer elemento de la anidada.
2. Pasa la tupla principal a lista, modifica el segundo elemento y vuelve a convertirla en tupla.
3. Desempaqueta la tupla con la anidada en una sola variable, y después desempaqueta también la anidada.

**13. Listas dentro de listas.**
1. Crea una lista de al menos 6 elementos en la que al menos dos sean listas.
2. Accede al segundo elemento de la primera lista anidada y modifícalo.
3. Elimina el tercer elemento de la lista principal por su índice.
4. Haz una copia con `copy()` y modifica una lista anidada de la copia. Explica por qué el cambio aparece también en la original y arréglalo.
5. *Extra:* une todas las listas anidadas en una sola lista plana, sin bucles.

**14. Inventario.** Una tienda guarda su inventario como `{"manzana": (0.40, 120), "pan": (1.10, 30)}`, con precio y unidades. Desempaqueta el precio y las unidades de las manzanas, calcula el valor de ese stock y añade un producto nuevo. ¿Por qué tiene sentido que precio y unidades vayan en una tupla?

**15. Palabras de una frase.** A partir de una frase, obtén: la lista de sus palabras en minúsculas, el número de palabras, el número de palabras **distintas** y las palabras ordenadas alfabéticamente.

## Detecta el error

**16.**
```python
compra = ["pan", "leche"]
compra = compra.append("huevos")
print(len(compra))
```

**17.**
```python
vacio = {}
vacio.add("Bilbao")
```

**18.** No da error, pero la profesora se lleva una sorpresa.
```python
notas_grupo_a = [7, 8, 6]
notas_grupo_b = notas_grupo_a
notas_grupo_b.append(10)
print(notas_grupo_a)        # esperaba [7, 8, 6]
```

## ¿Qué estructura?

**19.** Para cada caso, elige lista, tupla, diccionario o conjunto, y justifica en una línea:
1. el historial de temperaturas de un sensor, en orden;
2. el color RGB de un logotipo;
3. el teléfono de cada contacto de la agenda;
4. las etiquetas de un artículo, sin repetir;
5. los DNI que ya han votado, para impedir que voten dos veces.

## ¿Te atreves?

**20.** Imprime cada elemento de `numeros = [10, 20, 30, 40, 50]` en una línea.

**21.** Imprime en una línea cada elemento de `matriz = [[1, 2, 3], [4, 5, 6]]`.
