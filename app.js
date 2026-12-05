// Lógica común: menú jerárquico (menu.md), lección (entradas/<id>.md) e índice lateral.
marked.use(markedKatex({ throwOnError: false }));
const cargar = async ruta => marked.parse(await (await fetch(ruta, { cache: 'no-cache' })).text());
// Etiquetas de una lección: la línea <!-- etiquetas: a, b --> del principio (marked la conserva como comentario).
const leerEtiquetas = texto => texto.match(/<!-- etiquetas: (.*) -->/)?.[1].split(',').map(e => e.trim()) ?? [];

// Python coloreado como en Jupyter: comentarios, cadenas, palabras clave, funciones del sistema, números,
// nombres tras def/class y decoradores. Cada grupo de la expresión es una clase .py-<letra> de estilo.css.
const PYTHON = /(#.*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b(abs|all|any|bool|dict|enumerate|filter|float|int|isinstance|len|list|map|max|min|open|print|range|round|set|sorted|str|sum|super|tuple|type|zip)\b(?=\()|\b(\d[\d_]*\.?\d*(?:e[-+]?\d+)?)\b|(?<=\b(?:def|class) )(\w+)|(@[\w.]+)/g;
const resaltar = code => code.innerHTML = code.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(PYTHON, (m, ...g) => `<span class="py-${'cskbnfd'[g.findIndex(x => x !== undefined)]}">${m}</span>`);

// Página de un notebook (<!-- notebook -->, ipynb2md.ps1): la línea «Abrir en Colab» pasa a ser la barra
// superior y cada celda de código recibe su número, que estilo.css muestra como In [n]: / Out[n]:.
function pintarNotebook() {
  const barra = main.querySelector('h1 + p');
  if (barra) main.prepend(barra);
  let n = 0;
  main.querySelectorAll('pre:has(> .language-python), pre:has(> .language-out)')
    .forEach(pre => pre.dataset.n = pre.querySelector('.language-python') ? ++n : n);
}

// Menú: la lista anidada de menu.md; cada elemento con hijos se vuelve un <details> plegable.
async function crearMenu() {
  menu.innerHTML = await cargar('menu.md');
  [...menu.querySelectorAll('li:has(> ul)')].reverse().forEach(li => {
    const ul = li.querySelector(':scope > ul');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.append(...[...li.childNodes].filter(n => n !== ul));
    details.append(summary, ul);
    li.append(details);
  });
}

// Índice: un enlace por h2/h3; el marcador se desliza hasta la sección que se está leyendo.
function crearIndice() {
  const titulos = [...main.querySelectorAll('h2, h3')];
  toc.innerHTML = '<p>En esta página</p><i class="marcador"></i>';
  const enlaces = titulos.map(h => {
    const a = document.createElement('a');
    a.textContent = h.textContent;
    a.className = h.localName;
    a.onclick = () => h.scrollIntoView({ behavior: 'smooth' });
    return toc.appendChild(a);
  });
  onscroll = () => {
    const alFinal = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const i = alFinal ? titulos.length - 1 : Math.max(0, titulos.findLastIndex(h => h.getBoundingClientRect().top < innerHeight / 3));
    enlaces.forEach((a, j) => a.classList.toggle('activo', i === j));
    toc.style.setProperty('--y', enlaces[i]?.offsetTop + 'px');
    toc.style.setProperty('--h', enlaces[i]?.offsetHeight + 'px');
  };
  onscroll();
}

// Lección: se carga según el #id de la URL, con transición suave entre páginas.
async function mostrar() {
  const id = location.hash.slice(1) || 'inicio';
  const html = await cargar(`entradas/${id}.md`);
  const pintar = () => {
    main.innerHTML = html;
    main.querySelectorAll('code.language-python').forEach(resaltar);
    main.classList.toggle('notebook', html.includes('<!-- notebook -->'));
    if (main.matches('.notebook')) pintarNotebook();
    main.classList.toggle('roman', id.endsWith('-ejercicios'));   // hojas de ejercicios en tipografía Roman
    const activo = menu.querySelector(`a[href="#${id}"]`);
    menu.querySelectorAll('a').forEach(a => a.classList.toggle('activo', a === activo));
    const ruta = [];
    for (let d = activo?.closest('details'); d; d = d.parentElement.closest('details')) {
      d.open = true;
      ruta.unshift(d.firstChild.textContent.trim());
    }
    if (ruta.length) main.insertAdjacentHTML('afterbegin', `<p class="ruta">${ruta.join(' › ')}</p>`);
    const etiquetas = leerEtiquetas(html).map(e => `<a href="#grafo">${e}</a>`).join('');
    if (etiquetas) main.querySelector('h1').insertAdjacentHTML('afterend', `<p class="etiquetas">${etiquetas}</p>`);
    scrollTo({ top: 0, behavior: 'instant' });
    crearIndice();
    const grafo = main.querySelector('#grafo');
    if (grafo) crearGrafo(grafo);
    // Visualizaciones interactivas: <div data-modulo="entradas/<id>/x.js"> carga ese módulo y le pasa el div.
    main.querySelectorAll('[data-modulo]').forEach(async div => (await import(`./${div.dataset.modulo}`)).default(div));
  };
  document.startViewTransition ? document.startViewTransition(pintar) : pintar();
}

// Grafo: un nodo por lección del menú, con las etiquetas de su cabecera (<!-- etiquetas: … -->);
// dos lecciones se unen si comparten etiquetas. vis-network solo se descarga al abrir esta página.
async function crearGrafo(div) {
  const { Network } = await import('https://cdn.jsdelivr.net/npm/vis-network@10.1.5/standalone/esm/vis-network.min.js');
  const lecciones = await Promise.all([...menu.querySelectorAll('a')].map(async a => {
    const etiquetas = leerEtiquetas(await (await fetch(`entradas/${a.hash.slice(1)}.md`, { cache: 'no-cache' })).text());
    const bloque = a.closest('details')?.firstChild.textContent.trim();
    return { id: a.hash.slice(1), label: a.textContent, title: etiquetas.join(', '), group: bloque, etiquetas };
  }));
  const nodos = lecciones.filter(l => l.etiquetas.length);
  const aristas = nodos.flatMap((a, i) => nodos.slice(i + 1).flatMap(b => {
    const comunes = a.etiquetas.filter(e => b.etiquetas.includes(e));
    return comunes.length ? [{ from: a.id, to: b.id, value: comunes.length, title: comunes.join(', ') }] : [];
  }));
  const css = v => getComputedStyle(document.body).getPropertyValue(v);
  const red = new Network(div, { nodes: nodos, edges: aristas }, {
    nodes: { shape: 'dot', size: 12, font: { color: css('--texto'), face: 'system-ui' } },
    edges: { color: { color: css('--borde'), highlight: css('--acento') }, scaling: { min: 1, max: 6 }, smooth: false },
    physics: { barnesHut: { gravitationalConstant: -5000, springLength: 160 } },
  });
  red.on('click', e => e.nodes.length && (location.hash = e.nodes[0]));
}

// En móvil, tocar el menú lo abre o lo cierra (salvo al plegar una carpeta).
menu.onclick = e => e.target.closest('summary') || menu.classList.toggle('abierto');

onhashchange = mostrar;
crearMenu().then(mostrar);
