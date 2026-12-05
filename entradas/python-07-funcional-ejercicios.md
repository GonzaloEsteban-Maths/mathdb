# Ejercicios · 7 · Generadores, lambda, map, filter y decoradores

## Repaso de las lecciones 5 y 6

**1.** Escribe una función `leer_numeros(ruta)` que lea un archivo con un número por línea y devuelva una lista de `float`, saltándose las líneas vacías.

**2.** Escribe `aplicar(funcion, lista)`, que devuelva una lista con el resultado de aplicar `funcion` a cada elemento. Pruébala con `abs` y con `str.upper`.

## Ejercicios de la lección

**3. Comprensiones.** Escribe una sola línea para cada lista:
1. los cubos de los números del 1 al 10;
2. las palabras de una frase que tengan más de 4 letras;
3. las iniciales en mayúscula de las palabras de una frase.

*Pista:* `[expresión for elemento in secuencia if condición]`.

**4. Diccionario por comprensión.** A partir de `nombres = ["Ana", "Luis", "Eva"]`, construye `{"Ana": 3, "Luis": 4, "Eva": 3}` en una línea.

**5. Ordenar con lambda.** Tienes una lista de tuplas `(nombre, edad)`. Ordénala por edad con `sorted(lista, key=lambda persona: persona[1])`, y después de mayor a menor. *Pista:* `reverse=True`.

**6. Entre tres.**
1. Crea una lista con los números del 0 al 100.
2. Divídelos entre tres con `map` y una `lambda`.
3. Con `filter` y otra `lambda`, quédate con los resultados que tienen parte decimal.
4. Repite los pasos 2 y 3 con comprensiones. ¿Qué versión se lee mejor?

**7. Edades erróneas.** Crea una lista de edades en la que, por error, haya números negativos y valores mayores de 120. *Pista:* `random.randint(-7, 130)`.
1. Cuenta cuántos valores hay mal.
2. Usa `filter` para eliminar los valores imposibles.
3. Usa `map` para corregirlos en su lugar: los negativos por 0 y los mayores de 120 por 120.

**8. Números pares** (repaso, ejercicio 10). Escribe una función generadora que produzca los números pares entre 0 y un `n` que indique el usuario. Imprime todos los números generados.

**9. next y for.** Con el generador del ejercicio 8, pide los tres primeros valores con `next()` y recorre el resto con un `for`. ¿Por dónde empieza el `for`?

**10. Buscar en un archivo.** Escribe un generador `buscar(ruta, texto)` que recorra un archivo línea a línea y produzca solo las líneas que contienen `texto`.

**11. El Quijote a demanda.** Usa el generador del ejercicio 10 con `quijote.txt` para buscar «Quijote». Cada vez que encuentre una línea, imprímela y espera a que el usuario pulse Intro antes de buscar la siguiente. Si escribe «salir», termina.

**12. Mayúsculas.** Escribe un decorador `en_mayusculas` que convierta a mayúsculas el texto que devuelve la función decorada. Pruébalo con una función que devuelva un saludo.

**13. Cronómetro.** Escribe un decorador `cronometrar` que mida con `time.perf_counter()` cuánto tarda la función decorada. Compara con él `sum([x for x in range(10**7)])` y `sum(x for x in range(10**7))`. ¿Cuál tarda menos? ¿Cuál gasta menos memoria?

**14. Entradas positivas.** Escribe un decorador que compruebe que los dos argumentos de una función son números positivos y, si no lo son, devuelva un mensaje de error en vez de llamarla. Úsalo con una función que calcule el área de un rectángulo y con otra que calcule la de un triángulo.

**15. Contador de llamadas.** Escribe un decorador que cuente cuántas veces se ha llamado a una función y lo muestre en cada llamada.

## Detecta el error

**16.**
```python
pares = (x for x in range(10) if x % 2 == 0)
print(sum(pares))
print(max(pares))
```

**17.** Debería imprimir la lista de precios con IVA.
```python
precios = [10, 20, 30]
con_iva = map(lambda p: p * 1.21, precios)
print(con_iva)
```

**18.** Al llamar a `saludar("Ana")`, se imprime «Llamando…» pero luego sale `None`.
```python
def avisar(funcion):
    def envoltura(*args):
        print("Llamando...")
        funcion(*args)
    return envoltura

@avisar
def saludar(nombre):
    return f"Hola, {nombre}"

print(saludar("Ana"))
```

## ¿Lambda o def?

**19.** Un compañero escribe `calcular_iva = lambda precio, tipo=21: round(precio * (1 + tipo / 100), 2)` y la usa en diez sitios del programa. ¿Es una buena idea? ¿Cuándo está justificada una `lambda` y cuándo no?
