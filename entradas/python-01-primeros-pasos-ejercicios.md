# Ejercicios · 1 · Primeros pasos y strings

**1. Tipos de datos.** Define una variable de cada tipo primitivo: un entero, un flotante, una cadena y un booleano. Imprime el valor y el tipo de cada una. *Pista:* `print(x, type(x))`.

**2. Operaciones.** Define dos enteros e imprime su suma, resta, producto, división, división entera, potencia y resto. *Pista:* los operadores son `+ - * / // ** %`.

**3. Comparaciones.** Con `x = 10` e `y = 20`:
1. compara `x` e `y` con `==`, `!=`, `>`, `<`, `>=` y `<=`;
2. combina dos comparaciones con `and`, otras dos con `or` y niega una con `not`.

**4. Tu nombre.** Guarda tu nombre y tu apellido en dos variables.
1. Únelos con `+` y después con una *f-string*. *Pista:* no olvides el espacio entre los dos.
2. Imprime la primera letra del nombre, la última del apellido y la longitud del nombre completo.
3. Pásalo a mayúsculas.

**5. Comentarios.** Escribe un programa que sume dos números y comenta cada línea explicando para qué sirve, no lo que hace.

**6. Doble de la edad.** Pide al usuario su edad con `input()` y muestra el doble. Ejecútalo primero sin convertir y después convirtiendo. ¿Qué sale en cada caso y por qué?

**7. Transformar.** Parte de `"PYTHON es un lenguaje GENIAL"`. Pásala a minúsculas, a mayúsculas y con la inicial de cada palabra en mayúscula. Después inviértela carácter a carácter.

**8. Iniciales.** Con tu nombre y apellido en **una sola** cadena, extrae las iniciales con *slicing* y concatenación.

**9. Ticket.** Define `producto`, `precio` y `cantidad`. Muestra: «Compraste [cantidad] unidades de [producto] a [precio] € cada una. Total: [total] €», con el total en dos decimales.

**10. ¿Son iguales?** Define dos frases que solo se diferencien en las mayúsculas. Compáralas tal cual y después en minúsculas.

**11. Vocales.** Cuenta cuántas veces aparece cada vocal en una frase.

**12. Acrónimo.** A partir de `"Asociación Internacional de Programadores"`, construye `"AIP"`. ¿Qué haces con «de»?

**13. Sustituir y buscar.** En una frase, sustituye una palabra por otra. Después comprueba si una palabra que elijas aparece en la frase resultante.

**14. Reordenar.** Define una frase de tres palabras y escríbela con las palabras en orden inverso.

**15. Decimales y alineación.** Con `pi = 3.14159`:
1. muéstralo con 2 decimales;
2. alineado a la derecha en 10 caracteres con 3 decimales;
3. con 3 decimales alineado a la izquierda, a la derecha y centrado en 12 caracteres, entre barras `|` para ver los espacios.

**16. Tiempo.** Pide un número de segundos y muéstralo como horas, minutos y segundos: `3725` → `1 h 2 min 5 s`. *No uses ninguna pista: piensa qué operador da «lo que sobra».*

**17. Email.** Pide un correo como `"  Ana.Garcia@Empresa.COM "`. Límpialo (sin espacios y en minúsculas) y muestra por separado el usuario y el dominio. ¿Qué método te da la posición de la `@`?

**18. Matrícula.** Una matrícula española tiene la forma `"1234 BCD"`. Pide una matrícula y muestra las cifras como número (`int`) y las letras en minúsculas. ¿Funciona tu programa si el usuario escribe `"1234bcd"`? Si no, ¿qué tendrías que cambiar?

## Detecta el error

**19.**
```python
precio = input("Precio: ")
iva = precio * 0.21
print("Con IVA:", precio + iva)
```

**20.**
```python
nombre = "maría"
nombre[0] = "M"
print("Hola, " + nombre + ". Tienes " + 30 + " años.")
```

**21.** Este programa no da ningún error, pero el resultado no es el esperado.
```python
frase = "  hola mundo  "
frase.strip()
frase.upper()
print(frase)          # se esperaba "HOLA MUNDO"
```

## ¿Hace falta?

**22.** Un compañero quiere saber si un número es par y escribe `str(n)[-1] in "02468"`. Funciona. ¿Hace falta convertir a cadena? Propón una forma más directa y explica por qué es mejor.

## Reto final

**23. Presentación.** Pide al usuario su nombre y su edad.
1. Construye con una *f-string*: «Hola, me llamo [nombre] y tengo [edad] años».
2. Si la edad es mayor o igual que 18, imprime «Eres mayor de edad»; si no, «Eres menor de edad». *(Se adelanta el `if` de la lección 3.)*
3. Pasa el nombre a mayúsculas y cuenta cuántas veces aparece la letra «A».
4. Muestra cuántos años le faltan para cumplir 100, o cuántos hace que los cumplió.
