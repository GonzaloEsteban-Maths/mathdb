---
name: migrar-drive
description: Convierte una carpeta del Google Drive del usuario (una lección, un módulo de docencia, un libro, un proyecto) en una entrada de la web mathdb (GitHub Pages) y la enlaza en el menú. Úsala siempre que el usuario pida migrar, pasar, subir, añadir o publicar contenido del Drive en la web, crear una entrada o lección nueva a partir de una carpeta, o simplemente nombre un tema de su Drive ("haz la de RAG", "añade Transformers", "mete el módulo 5") en este proyecto, aunque no diga "Drive" ni "entrada".
---

# Migrar una carpeta del Drive a mathdb

Cada entrada de la web es un **resumen navegable** de una carpeta del Drive: cuenta qué hay, extrae las ideas clave y **enlaza** a los originales. No es una copia: los PDFs, notebooks y vídeos siguen en Drive.

La web es pública. Ten presente en todo momento qué es del usuario y qué no, y no publiques nada sin su visto bueno.

Antes de empezar, lee `CLAUDE.md` (arquitectura y reglas) y la entrada piloto `entradas/aprendizaje-reforzado.md`, que es el modelo de tono, estructura y extensión.

## 1. Localizar y recorrer la carpeta

- Busca la carpeta por nombre con `search_files` (`mimeType = 'application/vnd.google-apps.folder'`). Si hay varias candidatas, mira su ruta (`parentId`) y elige la que encaje con lo que pidió el usuario; si sigue habiendo duda, pregúntale.
- Recorre el contenido **nivel a nivel** con `parentId = '<id>'`. No uses `'<id>' in ancestors`: el Drive tiene entornos de Python sincronizados y devuelve cientos de carpetas basura. Ignora `.venv`, `venv`, `.git`, `__pycache__`, `node_modules`, `site-packages`, checkpoints y modelos (`.pt`, `.pth`, `.h5`, `.ckpt`).
- `search_files` pagina los resultados aunque pidas `pageSize` 100: si la respuesta trae `nextPageToken`, pide la página siguiente. Si no, se pierden archivos (así se quedaron fuera las diapositivas de teoría de *Árboles*).
- Para cada archivo anota: nombre, tipo, `id`, **propietario** y tamaño. El propietario decide qué se puede copiar (paso 3).

## 2. Leer y entender el material

- Lee con `read_file_content` los PDFs de teoría, los Markdown, los informes y las guías de práctica. De los notebooks basta con ver de qué tratan (títulos y celdas de texto).
- No hace falta leerlo todo: prioriza la teoría y lo que explique el proyecto o los resultados. Si un archivo es enorme, lee lo necesario para resumirlo.
- Busca lo que hace interesante la entrada: la idea central, las fórmulas clave, resultados concretos (números, métricas, gráficas) y lo aprendido.

## 3. Decidir qué se copia y qué se enlaza

| Material | Qué hacer |
|---|---|
| PDFs, notebooks, vídeos, código, carpetas | **Enlazar**, nunca copiar |
| Imágenes, GIFs o gráficas **del usuario** que ilustren bien | Copiar a `entradas/<id>/` (que pesen poco; si un GIF pasa de ~5 MB, busca otro o prescinde) |
| Archivos de alumnos u otras personas (otro `owner`) | Solo enlazar, y avisar al usuario |
| Libros o material con copyright | Solo enlazar o citar; nunca copiar |
| Datos personales (notas, nombres de alumnos, correos) | No aparecen en la entrada |

Formatos de enlace:
- Carpeta: `https://drive.google.com/drive/folders/<id>`
- Archivo: `https://drive.google.com/file/d/<id>/view`
- Notebook `.ipynb`: `https://colab.research.google.com/drive/<id>`

Los enlaces solo funcionan para quien tenga acceso en Drive. No cambies permisos de compartir: si el usuario quiere que los visitantes los abran, que lo decida él.

### Un diagrama de los materiales (siempre)

Cada lección lleva al menos un diagrama sacado de los materiales del usuario (diapositivas, apuntes, enunciados): el que mejor explique la idea central. Se colocan en `entradas/<id>/` y se insertan junto a la idea que ilustran, con texto alternativo descriptivo y un pie en cursiva que diga de qué material sale. Nunca de material de terceros. Si los materiales no tienen ningún diagrama, se le dice al usuario en lugar de inventarlo.

Para sacar un diagrama de un PDF (sin Python), descárgalo con `download_file_content` y usa el script de esta skill:

```powershell
& .\.claude\skills\migrar-drive\pdf2img.ps1 -Pdf '<ruta descargada>' -Pagina 3 -Salida 'entradas\<id>\diagrama.png' -Ancho 1400 -Recorte '0,0,1,0.93'
```

`-Recorte 'x,y,ancho,alto'` va en fracciones de la página: `'0,0,1,0.93'` quita el número de diapositiva de una presentación beamer; en una página vertical, renderiza primero la mitad superior para medir dónde cae el diagrama. Para elegir página conviene hacer antes una hoja de miniaturas (todas las páginas a 400 px). Usa PNG para diagramas con texto, que pesan 40-120 KB.

### Notebooks como página (siempre)

Cada notebook propio del usuario se muestra además como página de la web, convertido a Markdown. Se hace por defecto en cada migración; no se convierten notebooks de terceros, checkpoints ni notebooks vacíos o de prueba (`Untitled.ipynb`). El `.ipynb` no se copia: solo el `.md` resultante y sus gráficas en PNG.

1. Descárgalo con `download_file_content`: el conector lo guarda en un archivo local y te da la ruta.
2. Revisa las salidas antes de publicar: nada de datos de alumnos, rutas personales ni tokens.
3. Conviértelo con el script de esta skill (no hace falta Python):
   ```powershell
   & .\.claude\skills\migrar-drive\ipynb2md.ps1 -Notebook '<ruta descargada>' -Salida 'entradas\<id>-notebook.md' -CarpetaImg 'entradas\<id>\notebook' -RutaWeb 'entradas/<id>/notebook' -Titulo 'Notebook: <nombre>' -Colab 'https://colab.research.google.com/drive/<fileId>'
   ```
   Baja un nivel los títulos, deja el código en bloques ```` ```python ````, pasa las salidas de texto a bloques ```` ```text ```` (con su propio estilo en `estilo.css`), guarda los PNG de las salidas aparte, descarta los avisos de stderr, recorta las salidas de más de 60 líneas (logs de entrenamiento) y sustituye por un enlace a Colab las salidas HTML (animaciones) y las imágenes incrustadas en las celdas de texto, que suelen ser de terceros (cursos de Kaggle, fotos de producto).
4. Comprueba el peso: la página debería quedarse en decenas de KB. Si pasa de ~300 KB, busca qué la infla.
5. En la tabla de Materiales, el enlace del notebook apunta a su página (`[Nombre.ipynb](#<id>-notebook)`), no a Colab: la página ya lleva arriba «Abrir en Colab». No hace falta añadirlo a `menu.md`.

Los scripts `.ps1` de esta skill se guardan en UTF-8 **con BOM**: sin él, PowerShell 5.1 lee mal las tildes.

## 4. Escribir la entrada

Crea `entradas/<id>.md`, con `<id>` en minúsculas, sin tildes y con guiones (`aprendizaje-reforzado`, `rag`, `agentes-mcp`). La primera línea son sus etiquetas para el grafo de conocimiento (`#grafo`): temas, no herramientas ni lenguajes (Python lo uniría todo con todo), y **reutiliza las que ya existen** (`grep -h "etiquetas:" entradas/*.md`) para que la lección se enlace con las demás. Estructura:

```markdown
<!-- etiquetas: machine learning, deep learning, aprendizaje por refuerzo -->

# Título

*Mes Año · Contexto (p. ej. Docencia Laner · Módulo 4) · [Carpeta en Drive](https://drive.google.com/drive/folders/<id>)*

Una o dos frases: de qué va y el resultado más llamativo.

## Materiales

| Material | Qué es |
|---|---|
| [Nombre legible](enlace) | Descripción corta (tipo, páginas…) |

## Ideas clave

**Concepto.** Explicación breve, con fórmulas en KaTeX ($...$ y $$...$$) cuando ayuden.

## Proyecto / Resultados   ← solo si la carpeta tiene uno

Tablas de resultados, imágenes y una sección «### Lo aprendido».
```

Estilo:
- En español, directo y conciso: es un índice de consulta, no un libro. La piloto ronda las 70 líneas, y es una referencia razonable.
- Las secciones `##` y `###` alimentan el índice lateral, así que dales títulos cortos y útiles.
- Las imágenes se referencian **desde la raíz del sitio**: `entradas/<id>/archivo.gif`, no `archivo.gif`. Añade texto alternativo y, si aporta, un pie en cursiva.
- Omite las secciones que no tengan contenido real; no rellenes.

### Libros (Biblioteca)

Un libro es una ficha, no una lección (modelo: `entradas/simulation-modeling-and-analysis.md`):

1. Título y línea de metadatos: autor, edición, editorial, año, ISBN y `[Mi ejemplar en Drive](https://drive.google.com/file/d/<id>/view) (privado)`. Comprueba con `get_file_metadata` que el archivo sea privado (`visibility: PRIVATE`): así solo el usuario puede abrirlo. No cambies sus permisos.
2. Portada: la primera página del PDF con `pdf2img.ps1` a 440 px en JPEG (`entradas/<id>/portada.jpg`), insertada con `<img ... width="220">`. Nunca la portada de otra edición sacada de internet.
3. `## Resumen`, `## Ideas clave` y `## Índice`, con cada capítulo en un `<details>` plegable que lleve sus secciones resumidas en español y la página.
4. En el menú, bajo Biblioteca, por tema.

El conector no descarga archivos de más de 10 MB, y `read_file_content` solo extrae el principio de un libro largo. En ese caso, pide al usuario que deje el PDF en `privado/`, una carpeta del proyecto que está en `.gitignore` y nunca se publica. Di siempre qué parte del libro has leído y no escribas ideas clave de capítulos que no hayas leído.

## 5. Enlazarla en el menú y en la portada

- En `menu.md`, sitúa la entrada por **tema**, no por curso ni módulo. Docencia se divide en dos bloques: «Ingeniería de datos» (bases de datos, modelado, Big Data, DevOps, MLOps) y «Ciencia de datos e IA», que agrupa por temas (Machine learning, Deep learning, IA generativa…). Si una lección no encaja en ningún tema, crea uno nuevo. Si ya existe el elemento en gris (sin enlace), conviértelo en `[Título](#<id>)`. Si falta la rama, créala con la misma indentación de dos espacios.
- Añádela al principio de «Últimas lecciones» en `entradas/inicio.md`, con una línea de resumen y su contexto en cursiva.

No toques `app.js`, `estilo.css` ni `index.html`. Una entrada nueva es solo contenido. Si algo no se puede expresar en Markdown, coméntaselo al usuario en lugar de añadir código (principio de código mínimo).

## 6. Comprobar

Arranca el servidor en segundo plano (`& .\.claude\skills\migrar-drive\servidor.ps1 -Raiz (Get-Location).Path`; o `python -m http.server 8000`) y haz una captura headless de Chrome como indica `CLAUDE.md`. Si capturas `index.html` directamente, la lección sale **en blanco**: Chrome headless no completa la View Transition. Captura una copia temporal (`prueba-tmp.html`) con `<script>document.startViewTransition=null</script>` justo antes de `<script src="app.js">`, abriendo `http://localhost:8000/prueba-tmp.html#<id>`. Revisa en la captura:
- que las fórmulas se ven bien (KaTeX marca en rojo las que fallan);
- que las imágenes cargan y las tablas no se desbordan;
- que el menú marca la entrada y muestra la ruta encima del título.

Borra las capturas y páginas temporales y apaga el servidor al terminar.

## 7. Revisión del usuario y publicación

1. Resume al usuario qué has creado: la entrada, dónde está en el menú, qué imágenes copiaste y **qué archivos de terceros o dudosos encontraste**. Ofrécele verla en local.
2. **Espera su confirmación** antes de publicar: el *push* hace pública la entrada.
3. Con su OK, haz commit (en español, p. ej. `Añade entrada: RAG`) con el correo *noreply* de GitHub ya configurado, nunca con su correo personal, y `git push`. Comprueba en uno o dos minutos que `https://gonzaloesteban-maths.github.io/mathdb/#<id>` responde.
