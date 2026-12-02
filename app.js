// Lógica común: menú jerárquico (menu.md), lección (entradas/<id>.md) e índice lateral.
marked.use(markedKatex({ throwOnError: false }));
const cargar = async ruta => marked.parse(await (await fetch(ruta, { cache: 'no-cache' })).text());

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
    const activo = menu.querySelector(`a[href="#${id}"]`);
    menu.querySelectorAll('a').forEach(a => a.classList.toggle('activo', a === activo));
    const ruta = [];
    for (let d = activo?.closest('details'); d; d = d.parentElement.closest('details')) {
      d.open = true;
      ruta.unshift(d.firstChild.textContent.trim());
    }
    if (ruta.length) main.insertAdjacentHTML('afterbegin', `<p class="ruta">${ruta.join(' › ')}</p>`);
    scrollTo({ top: 0, behavior: 'instant' });
    crearIndice();
  };
  document.startViewTransition ? document.startViewTransition(pintar) : pintar();
}

// En móvil, tocar el menú lo abre o lo cierra (salvo al plegar una carpeta).
menu.onclick = e => e.target.closest('summary') || menu.classList.toggle('abierto');

onhashchange = mostrar;
crearMenu().then(mostrar);
