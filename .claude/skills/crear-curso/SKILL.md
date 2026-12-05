---
name: crear-curso
description: Convierte el material docente del Drive del usuario (presentaciones, docx de ejercicios, scripts de un módulo o asignatura) en un curso de la web mathdb, dividido en lecciones de 2-3 horas. Cada lección lleva tres páginas: el resumen del menú, una hoja de teoría didáctica y una hoja de ejercicios en tipografía Roman, con sus PDF descargables. Úsala siempre que el usuario pida crear, preparar o subir un curso, unas lecciones, hojas de teoría, hojas de ejercicios, apuntes o material para clase a partir de su Drive, o rehacer o corregir las del curso de Python, aunque no diga «curso». Para pasar una sola carpeta como entrada resumen, sin hojas, usa `migrar-drive`.
---

# Crear un curso a partir del material del Drive

El resultado es un curso dentro de la web: varias lecciones de 2-3 horas, y cada una con tres páginas y dos PDF. El modelo de referencia es el curso «Introducción a Python» (`entradas/python-0N-*.md`): ábrelo antes de empezar. Las plantillas exactas están en `references/plantillas.md`.

Antes de nada, lee `CLAUDE.md`, que tiene la arquitectura de la web y las reglas de privacidad y publicación, y la skill `migrar-drive`, que explica cómo recorrer el Drive y cómo se escribe una página de resumen. Esta skill da por sabido lo que dicen las dos.

Lo que sigue recoge las correcciones que hizo el usuario en la primera versión. Si sigues este orden, el curso debería salir bien a la primera.

## 1. Encontrar el material y decidir el alcance

- **Fuentes.** Busca en `G:\Mi unidad\01 · Docencia` (Drive montado). Suele haber varias ediciones del mismo módulo, de cursos y centros distintos. Usa **la más reciente** y compleméntala con otra edición solo si a la reciente le falta algo, como los scripts de ejemplo. Di al usuario qué versión has usado y cuáles has descartado.
- **Libro de referencia.** Busca en `G:\Mi unidad\Biblioteca general` y en las carpetas de bibliografía del módulo un libro que cubra el temario (para Python básico: McKinney, *Python for Data Analysis*, caps. 2 y 3; hay versión en español). Extrae el texto con `pdftotext` (en `/ucrt64/bin`) y lee solo los capítulos que tocan. El libro sirve para dar profundidad a la teoría y se **cita** por apartados. No se copia texto ni se enlaza el PDF del Drive, porque tiene copyright: enlaza su edición abierta si existe (wesmckinney.com/book) y la documentación oficial en español.
- **Derechos.** El material de Laner firmado por compañeros es de la empresa y se puede usar. Revisa de todos modos el `owner` de cualquier archivo que vaya a publicarse.
- **Preguntas al usuario**, solo las que cambian el trabajo: alcance (qué temas entran y cuáles se quedan fuera, por ejemplo Numpy o Pandas) y si los ejercicios llevan soluciones. Hasta ahora: sin soluciones.
- **Reparto en lecciones.** Agrupa el temario en sesiones de 2-3 h, según el número de diapositivas y la longitud de los ejercicios. Antes de escribir, enseña la tabla de lecciones al usuario en un plan.

## 2. Escribir cada lección

Para cada lección se escriben tres archivos. Ve lección a lección: si el contexto se compacta a mitad, lo hecho queda completo y se puede retomar.

### 2.1 Página de la lección (`<id>.md`)

Es el resumen que aparece en el menú, con el formato de `migrar-drive`. Lleva la línea de etiquetas, los metadatos con la carpeta de Drive, una introducción breve, la tabla **Materiales** y el **Resumen**. La tabla Materiales enlaza a la hoja de teoría, la hoja de ejercicios y sus dos PDF, **no** a los pptx ni a los docx. Los alumnos no tienen acceso a ese Drive, y las hojas ya los sustituyen.

### 2.2 Hoja de teoría (`<id>-teoria.md`)

El usuario rechazó la primera versión porque la teoría era el resumen de la página impreso. Tiene que ser **material para aprender**, más completo que el resumen y con otra estructura. Para diseñarla, invoca la skill educativa:

- `education-agent-skills:worked-example-fading-designer`. De ella salen:
  - un **ejemplo resuelto** que explica por qué se da cada paso, no lo que hace el código;
  - una pregunta **«Explícalo»**, para que el alumno razone el ejemplo en vez de leerlo por encima;
  - un **«Ojo con este error»** con el fallo típico;
  - un **«Ahora tú»** con huecos `___`, que es el primer paso para retirar la ayuda.

Cierra con «Comprueba lo que sabes» y «Para saber más», que es donde va el libro.

Tras el título va **directamente** el primer apartado (`## 1. …`). Nada de línea de fuentes, objetivos, «Cómo usar esta hoja» ni preguntas de «Antes de empezar», y nada de pie con enlaces: el usuario pidió quitarlos todos. Si el texto menciona algo de lo quitado («la pregunta del principio»), reescríbelo para que se entienda solo.

### 2.3 Hoja de ejercicios (`<id>-ejercicios.md`)

Para ordenarla, invoca `education-agent-skills:practice-problem-sequence-designer`. De ella salen:

- el orden de lo más fácil a lo más difícil (primero con pista, luego sin pista, luego combinando ideas);
- la variación de contextos;
- ejercicios de **«Detecta el error»** con los fallos típicos;
- un ejercicio de **«¿hace falta?»** o **«¿qué estructura?»**, que comprueba que el alumno piensa y no aplica la receta;
- un **repaso** de lecciones anteriores al principio (práctica espaciada).

Conserva **todos** los ejercicios originales del usuario, reordenados, y añade los nuevos. Si una lección no tiene hoja de ejercicios en el Drive, créalos tú a partir de la teoría.

El usuario quiere una hoja **limpia, solo con enunciados**:
- nada entre el título y el primer ejercicio o sección: ni línea de fuentes, ni enlace al PDF, ni «Cómo trabajar esta hoja»;
- sin secciones «Nivel 1/2/3» (la dificultad se nota en el orden);
- sin frases de introducción bajo los títulos de sección: el título *es* el enunciado;
- sin pie de navegación a otras lecciones;
- numeración continua y sin soluciones.

Si después del repaso no hay ningún título, los ejercicios propios quedarían dentro de «Repaso». Para separarlos, usa un único `## Ejercicios de la lección`.

La tipografía Roman ya la pone la web. `app.js` da la clase `.roman` a toda página cuyo id termina en `-ejercicios`, y `estilo.css` la pinta con serif del sistema (Latin Modern Roman o Times New Roman). Basta con respetar el sufijo. No uses Google Fonts.

### 2.4 Reglas de contenido

- **Datos de prácticas.** Si un ejercicio necesita un archivo de datos que está en el Drive privado, enlaza una fuente pública equivalente. Por ejemplo, el Quijote del Proyecto Gutenberg: `https://www.gutenberg.org/ebooks/2000.txt.utf-8`. La instrucción de descarga va dentro del primer ejercicio que lo usa.
- **Código.** Las líneas de código no deben pasar de unos 80 caracteres: en el móvil y en el PDF, las largas obligan a hacer scroll.
- **Ejemplos verificados.** Ejecuta con `python -I` cada ejemplo cuyo resultado aparezca en la hoja (en un comentario o en el texto) y corrige lo que no coincida. Ojo con los `float`: ya pasó que `8.8 * 3` se anunciaba como `26.4`.
- **Imágenes.** Como mucho un diagrama propio del usuario por lección, sacado de sus diapositivas. Si no hay ninguno, no se inventa.

## 3. Menú, inicio y enlaces

- En `menu.md` solo van las páginas de lección, agrupadas bajo `Docencia › <área> › <curso>`. Las hojas se abren desde la tabla Materiales.
- Añade a «Últimas lecciones» de `entradas/inicio.md` una sola línea, que apunte a la lección 1.
- Comprueba que todo enlace `#id` tiene su `entradas/<id>.md` y que toda ruta `entradas/...` existe:

```bash
cd entradas && grep -oh "](#[a-z0-9-]*)" <prefijo>*.md | sort -u | sed 's/](#\(.*\))/\1/' | while read i; do [ -f "$i.md" ] || echo "FALTA $i"; done
```

## 4. PDF

Con el servidor local en marcha (`/levantar`), imprime las dos hojas de cada lección:

```powershell
& .\.claude\skills\crear-curso\scripts\imprimir-pdfs.ps1 -Ids <id1>, <id2>, ...      # -Solo teoria | ejercicios
```

El script crea una página temporal y la borra al terminar. Esa página oculta el menú y el índice, desactiva la View Transition y evita que un título o una etiqueta en negrita queden solos al pie de una página. También reescribe los enlaces a la web publicada. **Cada vez que cambie una hoja, hay que volver a generar su PDF.**

Revisa al menos una página de cada tipo convertida a imagen con `.claude/skills/migrar-drive/pdf2img.ps1`, y léela.

## 5. Comprobar y entregar

- Haz capturas headless de una teoría y una hoja de ejercicios, con el método de `CLAUDE.md`. Comprueba el coloreado de Python, la tipografía Roman en los ejercicios y que el índice lateral no esté saturado.
- Borra los temporales.
- Resume al usuario:
  - qué versión del material has usado;
  - qué ejercicios son nuevos;
  - qué datos has sustituido por fuentes públicas;
  - qué has decidido tú sin que te lo pidiera.
- Haz commit y push solo con su visto bueno, en la rama de trabajo. Se publica en Pages al fusionar con `main`.
