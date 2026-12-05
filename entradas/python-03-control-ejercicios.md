# Ejercicios · 3 · Estructuras de control

## Repaso de las lecciones 1 y 2

**1.** Con `alumno = {"nombre": "Eva", "notas": [6, 8, 7]}`, muestra «Eva tiene 3 notas; la última es un 7» usando solo indexación y `len()`.

**2.** Convierte `"rojo,verde,rojo,azul"` en un conjunto de colores y di cuántos colores distintos hay.

## Ejercicios de la lección

**3. Condicional simple.** Pide un número e indica si es mayor, menor o igual que 10. *Pista:* `if`, `elif`, `else`, y recuerda convertir con `int()`.

**4. Edades.** Pide la edad e imprime si es un niño (menos de 12), un adolescente (de 12 a 17) o un adulto (18 o más). *Pista:* ordena las condiciones de menor a mayor y aprovecha que solo se ejecuta la primera que se cumple.

**5. for simple.** Imprime los números del 1 al 10. *Pista:* `range(1, 11)`.

**6. while simple.** Pide números y súmalos hasta que el usuario introduzca uno negativo. Muestra el total. *Pista:* el acumulador se crea antes del bucle.

**7. break.** Recorre los números del 1 al 10, pero sal del bucle al llegar al 7.

**8. continue.** Imprime los números del 1 al 10 menos el 5, usando `continue`.

**9. for con else.** Recorre los números del 1 al 5 buscando el 3. Si no lo encuentras, imprime «No se encontró el número 3» con un `else` en el `for`. Prueba también con un rango que no contenga el 3.

**10. Signos.** Pide dos números. Si los dos son positivos, imprime «Ambos son positivos»; si al menos uno es negativo, «Hay al menos un número negativo». ¿Qué pasa con el 0?

**11. Par y múltiplo de 4.** Pide un número y di si es par o impar. Si es par, comprueba además si es divisible por 4.

**12. Contraseña.** Pide una contraseña hasta que el usuario escriba la correcta (por ejemplo, `"1234"`) e imprime «Acceso concedido». Después limita a tres intentos y, si se agotan, imprime «Cuenta bloqueada».

**13. Palabras largas.** Con `palabras = ["python", "bucles", "condicional", "anidado", "ejercicio"]`, imprime solo las de más de 6 letras y cuenta cuántas son.

**14. Ranking.** Con `nombres = ["Ana", "Luis", "Eva"]` y `puntos = [87, 92, 78]`, imprime `1. Ana: 87 puntos`, `2. Luis: 92 puntos`… usando `enumerate` y `zip`, sin manejar índices a mano.

**15. Matriz.** Imprime fila a fila los elementos de `matriz = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]` con un `for` anidado. Después calcula la suma de cada fila y la de la diagonal.

**16. Divisible por 2 y por 3.** Recorre `numeros = [6, 4, 9, 12, 15]`. Si un número es divisible por 2, comprueba si también lo es por 3 e imprime «Divisible por 2 y 3» o «Solo divisible por 2». ¿Qué hace tu programa con el 9?

**17. Tablas de multiplicar.** Imprime las tablas del 1 al 5 con bucles anidados, alineadas en columnas.

**18. Adivina el número.** Define un número secreto. Pide intentos hasta que el usuario lo acierte y di en cada intento si se ha pasado o se ha quedado corto. Al final, muestra cuántos intentos ha necesitado. *Extra:* que el secreto sea aleatorio con `random.randint(1, 100)`.

**19. Número primo.** Pide un número y di si es primo. Usa un `for` con `else`. ¿Hasta qué número hace falta probar divisores?

**20. Frecuencias.** Pide una frase y construye un diccionario con cuántas veces aparece cada palabra. Muestra las palabras que aparecen más de una vez.

## Detecta el error

**21.** Debería decir «Fin de semana» solo el sábado y el domingo.
```python
dia = input("Día: ")
if dia == "sábado" or "domingo":
    print("Fin de semana")
```

**22.** Debería imprimir la cuenta atrás 5, 4, 3, 2, 1.
```python
n = 5
while n > 0:
    print(n)
n = n - 1
```

**23.** Debería mostrar «suspenso» con un 4 y «notable» con un 8.
```python
nota = 8
if nota >= 5:
    print("aprobado")
elif nota >= 7:
    print("notable")
else:
    print("suspenso")
```

## ¿Hace falta un bucle?

**24.** Un compañero calcula la suma de los números del 1 al 1000 con un `for`. Otra compañera escribe `sum(range(1, 1001))` y un tercero, `1000 * 1001 // 2`. Los tres dan lo mismo. ¿Cuál elegirías en cada situación y por qué?

## Reto · Calculadora (sin funciones)

**25.** Escribe un programa que muestre al usuario cinco opciones:

```text
1. Sumar   2. Restar   3. Dividir   4. Multiplicar   5. Salir
```

Si elige una de las cuatro primeras, pide dos números, haz la operación y muestra el resultado. Después vuelve a mostrar el menú. Con «Salir», el programa termina. Si elige una opción que no existe, avísale.

*Resuélvelo con `if`/`elif` y después con `match`. En la lección 5 lo reescribirás con funciones.*
