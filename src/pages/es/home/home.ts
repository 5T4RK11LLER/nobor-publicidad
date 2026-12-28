/* ==========================================================================
   INICIO: ANIMACIÓN DE RESALTADO REUTILIZABLE
   Prepara retrasos escalonados y dispara la animación al entrar en vista.
   ========================================================================== */

// --- INICIO: Helper de resaltado ---
function configurarResaltado(contenedor: HTMLElement | null, observarAlEntrar: boolean): void {
  if (!contenedor) return;

  const palabras = contenedor.querySelectorAll<HTMLElement>('.resaltado');
  if (palabras.length === 0) return;

  palabras.forEach((palabra, i) => {
    palabra.style.setProperty('--retraso', `${0.3 + i * 0.5}s`);
  });

  contenedor.classList.add('preparado');

  const activar = (): void => {
    void document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => contenedor.classList.add('animar'));
      });
    });
  };

  if (!observarAlEntrar) {
    activar();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        activar();
        observer.disconnect();
      }
    },
    { threshold: 0.2 }
  );

  observer.observe(contenedor);
}
// --- FIN: Helper de resaltado ---

/* ==========================================================================
   FIN: ANIMACIÓN DE RESALTADO REUTILIZABLE
   ========================================================================== */


/* ==========================================================================
   INICIO: SECCIÓN HERO (.hero)
   Configura los retrasos del resaltado, espera la carga de fuentes y dispara
   la animación definida en home.css.
   ========================================================================== */

// --- INICIO: Animación de palabras resaltadas ---
const hero = document.querySelector<HTMLElement>('.hero');
configurarResaltado(hero, false);
// --- FIN: Animación de palabras resaltadas ---

/* ==========================================================================
   FIN: SECCIÓN HERO
   ========================================================================== */


/* ==========================================================================
   INICIO: SECCIÓN SOBRE NOSOTROS (.sobre-nosotros)
   Dispara el subrayado animado cuando la sección entra en el viewport.
   ========================================================================== */

// --- INICIO: Animación de palabras resaltadas ---
const sobreNosotros = document.querySelector<HTMLElement>('.sobre-nosotros');
configurarResaltado(sobreNosotros, true);
// --- FIN: Animación de palabras resaltadas ---

/* ==========================================================================
   FIN: SECCIÓN SOBRE NOSOTROS
   ========================================================================== */


/* ==========================================================================
   INICIO: CARRUSEL DE MARCAS (.marcas-grupo)
   Clona la pista de logotipos para mantener el bucle continuo sin cortes.
   ========================================================================== */

// --- INICIO: Duplicado de pista para bucle infinito ---
const grupoMarcas = document.querySelector<HTMLUListElement>('.marcas-grupo');

if (grupoMarcas) {
  // Duplica los logos para que el carrusel no tenga cortes
  const copia = grupoMarcas.cloneNode(true) as HTMLUListElement;
  copia.setAttribute('aria-hidden', 'true');
  grupoMarcas.after(copia);
}
// --- FIN: Duplicado de pista para bucle infinito ---

/* ==========================================================================
   FIN: CARRUSEL DE MARCAS
   ========================================================================== */


/* ==========================================================================
   INICIO: CARRUSEL DE TRABAJOS (.proyectos-seccion)
   Control de desplazamiento por botones y adaptación a arrastre/scroll.
   ========================================================================== */

// --- INICIO: Inicialización del carrusel de proyectos ---
const pistaProyectos = document.querySelector<HTMLElement>('.proyectos-pista-wrapper');
const anterior = document.querySelector<HTMLButtonElement>('.proyectos-nav--prev');
const siguiente = document.querySelector<HTMLButtonElement>('.proyectos-nav--next');

if (pistaProyectos && anterior && siguiente) {
  const tarjetas = Array.from(pistaProyectos.querySelectorAll<HTMLElement>('.proyecto-tarjeta'));
  const centro = (el: Element): number => {
    const caja = el.getBoundingClientRect();
    return caja.left + caja.width / 2;
  };

  const actualizar = (): void => {
    const maximo = pistaProyectos.scrollWidth - pistaProyectos.clientWidth;
    anterior.disabled = pistaProyectos.scrollLeft <= 1;
    siguiente.disabled = pistaProyectos.scrollLeft >= maximo - 1;

    // Marca la foto más cercana al centro
    const medio = centro(pistaProyectos);
    const distancias = tarjetas.map((t) => Math.abs(centro(t) - medio));
    const cercana = distancias.indexOf(Math.min(...distancias));
    tarjetas.forEach((t, i) => t.classList.toggle('activa', i === cercana));
  };

  const mover = (direccion: number): void => {
    const ancho = tarjetas[0]?.offsetWidth ?? 0;
    pistaProyectos.scrollBy({ left: direccion * (ancho + 16), behavior: 'smooth' });
  };

  anterior.addEventListener('click', () => mover(-1));
  siguiente.addEventListener('click', () => mover(1));
  pistaProyectos.addEventListener('scroll', actualizar, { passive: true });
  new ResizeObserver(actualizar).observe(pistaProyectos);
}
// --- FIN: Inicialización del carrusel de proyectos ---

/* ==========================================================================
   FIN: CARRUSEL DE TRABAJOS
   ========================================================================== */


/* ==========================================================================
   INICIO: EXPORTACIÓN DE MÓDULO
   Mantiene el archivo tratado como módulo ES/TypeScript.
   ========================================================================== */
export {};
/* ==========================================================================
   FIN: EXPORTACIÓN DE MÓDULO
   ========================================================================== */