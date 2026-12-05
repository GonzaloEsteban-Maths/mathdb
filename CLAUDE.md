# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Web estática para GitHub Pages que organiza las sesiones de docencia, libros y conocimiento del Google Drive del usuario. Está en fase de prueba de concepto con una única entrada piloto (`aprendizaje-reforzado`). El usuario escribe en español.

**Principio rector: código mínimo sin perder funcionalidad.** Sin frameworks, sin paso de build, sin `package.json`. Antes de añadir un archivo, una dependencia o una abstracción, comprobar si se puede evitar.

## Arquitectura

Tres archivos de código: `index.html` (solo carga librerías y define `#menu`, `#main` y `#toc`), `app.js` y `estilo.css`. El diseño elegido es estilo «documentación técnica» y usa las fuentes del sistema (`system-ui`, `ui-monospace`). **No usar Google Fonts** ni otras fuentes externas: el usuario lo descartó por privacidad (RGPD) y por no depender de servicios externos.

- `app.js` es la lógica común. Construye el menú jerárquico a partir de la lista anidada de `menu.md` (cada elemento con hijos se convierte en un `<details>` plegable) y carga la lección `entradas/<id>.md` según el *hash* de la URL (`#id`; sin hash, `inicio`). Las páginas cambian con la View Transitions API. También genera el índice de la derecha a partir de los `h2`/`h3`: el enlace activo se calcula al hacer scroll y un `.marcador` se desliza con las variables CSS `--y`/`--h`.
- Grafo de conocimiento: cada lección del menú empieza con `<!-- etiquetas: a, b, c -->` (marked no muestra el comentario; `app.js` las pinta como chips bajo el `h1`, enlazados a `#grafo`). La página `entradas/grafo.md` contiene un `<div id="grafo">`; al pintarla, `app.js` importa vis-network por CDN (solo ahí), lee las etiquetas de todas las lecciones del menú y une las que comparten alguna. El color del nodo es su carpeta del menú.
- Páginas de notebook: las que genera `ipynb2md.ps1` empiezan con `<!-- notebook -->`; `app.js` añade entonces la clase `.notebook` a `#main` y numera las celdas, y `estilo.css` las pinta como JupyterLab (`In [n]:`, `Out[n]:` para los bloques ```` ```out ````, barra superior con el kernel). El coloreado de Python es una expresión regular de `app.js` (sin librerías) y se aplica a todo bloque ```` ```python ````.
- Modo oscuro: todos los colores son variables de `:root` y `@media (prefers-color-scheme: dark)` las redefine. No escribir colores fijos fuera de ahí. Las imágenes mantienen fondo blanco.
- Los enlaces del índice no usan `href="#..."` sino `scrollIntoView`, porque el hash está reservado para elegir la lección.
- `estilo.css` define la rejilla menú | lección | índice, las partes fijas al hacer scroll y el despliegue animado de `<details>`. Por debajo de 1100 px se oculta el índice. Por debajo de 700 px el menú pasa a ser una barra fija «☰ Menú» que `app.js` abre y cierra con la clase `.abierto` (tocar una carpeta no la cierra). Las animaciones (`::details-content`, `interpolate-size`, View Transitions) solo funcionan en Chromium; en otros navegadores la web funciona sin ellas.
- Para comprobar cambios con capturas headless de Chrome, cargar la página dentro de un `<iframe>` en una página temporal: el modo headless no baja de ~500 px de ancho y, dentro de iframes, las animaciones CSS no avanzan, así que conviene desactivarlas en la prueba. Si la lección sale en blanco o desvaída, es la View Transition congelada: copiar `index.html` a una página temporal con `<script>document.startViewTransition = null</script>` antes de `app.js`. Borrar la página temporal al terminar.
- En `menu.md`, un elemento con enlace (`[Título](#id)`) es una lección, y uno sin enlace es una carpeta o una lección pendiente, que se muestra en gris. El menú agrupa por temas, no por cursos ni módulos: Docencia, con los bloques «Ingeniería de datos» y «Ciencia de datos e IA», luego Biblioteca y Proyectos IA-ML. El curso de origen solo se indica en la línea de metadatos de cada lección.
- Librerías por CDN con versión fijada: marked, KaTeX y marked-katex-extension (fórmulas `$...$` y `$$...$$`).
- Los recursos de una entrada viven en `entradas/<id>/`. En el Markdown se referencian **desde la raíz del sitio** (`entradas/<id>/imagen.gif`), porque el HTML resultante se inserta en la página principal.
- Las entradas resumen el contenido y **enlazan** a los originales en Drive (PDFs, notebooks de Colab, carpetas). No se copian PDFs ni notebooks al repo: solo imágenes ligeras para ilustrar.
- Excepción: el curso «Introducción a Python» (`entradas/python-0N-*.md`) tiene, por lección, tres páginas: la lección (resumen, en el menú), una hoja de teoría (`<id>-teoria.md`: empieza directamente en el primer apartado tras el título; material didáctico completo con ejemplos resueltos, «Explícalo», errores frecuentes y huecos que completar, apoyado en McKinney, *Python for Data Analysis*) y una hoja de ejercicios (`<id>-ejercicios.md`: solo enunciados, de menos a más difíciles, con repaso de lecciones anteriores y «Detecta el error»; sin cabecera de fuentes, instrucciones, secciones de nivel ni pie de navegación, y sin soluciones). `app.js` da a las páginas `*-ejercicios` la clase `.roman` (tipografía Roman del sistema). Los PDF `entradas/<id>/teoria.pdf` y `ejercicios.pdf` se imprimen de las dos hojas con `.claude/skills/crear-curso/scripts/imprimir-pdfs.ps1`; no son copias del Drive. Si se cambia una hoja, hay que regenerar su PDF. Para crear o rehacer un curso así, usa la skill `crear-curso`.

## Añadir una entrada

El proceso completo (qué copiar y qué enlazar, comprobación y publicación) está en la skill `.claude/skills/migrar-drive/SKILL.md`. En resumen:

1. Localizar la carpeta en Drive con el conector de Google Drive y leer su contenido (`read_file_content` para PDFs y Markdown). El Drive tiene sincronizados entornos de Python enteros (`.venv`, `__pycache__`, PyTorch…), así que las búsquedas con `'<id>' in ancestors` devuelven cientos de carpetas basura. Hay que recorrer la carpeta nivel a nivel con `parentId = '<id>'` e ignorar `.venv`, `.git` y similares.
2. Crear `entradas/<id>.md` con la misma estructura que la piloto: título, línea de metadatos con enlace a la carpeta, resumen, tabla de **Materiales**, **Ideas clave** y proyecto o resultados.
3. Enlazarla en su sitio del árbol de `menu.md` como `[Título](#<id>)` y, si procede, añadirla a «Últimas lecciones» en `entradas/inicio.md`.

## Publicación

Repositorio público `GonzaloEsteban-Maths/mathdb`. GitHub Pages sirve la rama `main` desde la raíz en https://gonzaloesteban-maths.github.io/mathdb/, y cada `git push` vuelve a publicar la web en uno o dos minutos. `git push` usa la sesión de `gh` (`gh auth setup-git`).

- `git` está en `C:\Program Files\Git\cmd` y `gh` en `C:\Program Files\GitHub CLI`. Ambos están en el PATH del sistema, pero una sesión abierta antes de instalarlos no los ve. Si `git` no se reconoce, recarga el PATH en el mismo comando: `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User'); git status`.

- **No borrar `.nojekyll`.** Sin ese archivo, GitHub Pages pasa los `.md` por Jekyll, los convierte en `.html`, y `menu.md` y `entradas/*.md` dejan de existir: la web queda vacía.
- Los commits usan el correo privado de GitHub (`...@users.noreply.github.com`). No hacer commits con el correo personal del usuario.

## Privacidad

GitHub Pages es público. Muchas carpetas del Drive contienen libros con copyright, archivos de alumnos u otras personas (comprobar el `owner` de cada archivo) o asuntos personales. No copiar al repo archivos de terceros ni PDFs de libros, y confirmar con el usuario antes de hacer *push* de contenido nuevo.

## Vista previa local

No hay build, lint ni tests. `fetch` no funciona con `file://`, así que hace falta un servidor estático. Sirve el de la skill o, ahora que hay Python 3.14 instalado (para el usuario, con `winget`), `python -m http.server 8000`:

```powershell
& .\.claude\skills\migrar-drive\servidor.ps1 -Raiz (Get-Location).Path   # luego abrir http://localhost:8000/
```

Para comprobar que una entrada se renderiza bien (fórmulas, tablas, imágenes) sin abrir el navegador, se puede hacer una captura con Chrome en modo headless y revisarla. El perfil aparte (`--user-data-dir`) evita chocar con el Chrome que tenga abierto el usuario, y `Start-Process -Wait` espera a que termine la captura:

```powershell
Start-Process -Wait "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" '--headless=new --disable-gpu --user-data-dir="<carpeta temporal>\perfil" --window-size=1100,2600 --virtual-time-budget=8000 --screenshot="<ruta>\captura.png" http://localhost:8000/#<id>'
```
