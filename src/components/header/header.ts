/*
===============================================================================
HEADER / NAVBAR - LÓGICA DE INTERACCIÓN
Este archivo controla la pill activa, los selectores y los paneles desplegables.
===============================================================================
*/

// ============================================================================
// 1. INICIALIZACIÓN DE LA NAVEGACIÓN
// Inicio: localizar el menú y arrancar el comportamiento de la pill
// ============================================================================

const menu = document.querySelector<HTMLUListElement>(
  '.site-navbar .navbar-nav'
);

if (menu) {
  marcarSeccionActual(menu); // primero se elige el activo
  iniciarPill(menu);
}

function marcarSeccionActual(menu: HTMLUListElement): void {
  const normalizar = (ruta: string): string =>
    ruta.replace(/index\.html$/, '').replace(/\/?$/, '/');

  const actual = normalizar(window.location.pathname);
  const enlaces = menu.querySelectorAll<HTMLElement>('.nav-link');

  // Las páginas de servicios pertenecen al botón "Servicios"
  const esServicio = /\/about-(web|mark|edit)\/$/.test(actual);

  enlaces.forEach((enlace) => {
    let activo = false;

    if (enlace instanceof HTMLAnchorElement) {
      // Se ignoran los enlaces que todavía tienen href="#"
      activo =
        enlace.getAttribute('href') !== '#' &&
        normalizar(enlace.pathname) === actual;
    } else {
      activo = esServicio && enlace.dataset.bsTarget === '#servPanel';
    }

    enlace.classList.toggle('active', activo);

    if (activo) {
      enlace.setAttribute('aria-current', 'page');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });
}

// ============================================================================
// 2. PILL ANIMADA DE NAVEGACIÓN
// Inicio: mover el indicador detrás del enlace activo
// ============================================================================

function iniciarPill(menu: HTMLUListElement): void {
  // ---------- Elementos relacionados con los enlaces del menú ----------
  const enlaces = menu.querySelectorAll<HTMLAnchorElement>('.nav-link');

  // ---------- Posición y tamaño del indicador ----------
  const moverPill = (): void => {
    const activo = menu.querySelector<HTMLAnchorElement>('.nav-link.active');
    if (!activo) return;

    menu.style.setProperty('--x', `${activo.offsetLeft}px`);
    menu.style.setProperty('--y', `${activo.offsetTop}px`);
    menu.style.setProperty('--w', `${activo.offsetWidth}px`);
    menu.style.setProperty('--h', `${activo.offsetHeight}px`);
  };

  // ---------- Clic en los enlaces: actualizar el elemento activo ----------
  enlaces.forEach((enlace) => {
    enlace.addEventListener('click', (evento) => {
      // Ignora el clic automático que solo cierra un panel.
      if (!evento.isTrusted) return;

      enlaces.forEach((otro) => {
        otro.classList.remove('active');
        otro.removeAttribute('aria-current');
      });

      enlace.classList.add('active');
      enlace.setAttribute('aria-current', 'page');

      menu.classList.add('animar');
      moverPill();
    });
  });

  // ---------- Activación y reajuste del indicador ----------
  menu.classList.add('con-pill');

  // Recoloca la pill si cambia el tamaño (ventana, fuente o menú móvil).
  new ResizeObserver(moverPill).observe(menu);
  void document.fonts.ready.then(moverPill);
}

// Fin de la zona 2: pill animada de navegación


// ============================================================================
// 3. SELECTOR DE IDIOMA
// Inicio: marcar visualmente el idioma seleccionado.
// Nota: esta zona todavía no realiza la traducción de la página.
// ============================================================================

const idiomas = document.querySelectorAll<HTMLButtonElement>('.lang-option');

idiomas.forEach((opcion) => {
  opcion.addEventListener('click', () => {
    idiomas.forEach((otra) => otra.removeAttribute('aria-current'));
    opcion.setAttribute('aria-current', 'true');
  });
});

// Fin de la zona 3: selector de idioma


// ============================================================================
// 4. UBICACIÓN RESPONSIVE DEL PANEL DE SERVICIOS
// Inicio: mover el panel según el tamaño de pantalla.
// En escritorio queda debajo de la barra; en móvil, dentro del elemento
// Servicios.
// ============================================================================

const servPanel = document.querySelector<HTMLElement>('#servPanel');
const navPanels = document.querySelector<HTMLElement>('#navPanels');
const servItem = document.querySelector<HTMLElement>(
  '[data-bs-target="#servPanel"]'
)?.parentElement;

const escritorio = window.matchMedia('(min-width: 992px)');

function ubicarPanel(): void {
  if (!servPanel || !navPanels || !servItem) return;

  if (escritorio.matches) {
    navPanels.prepend(servPanel);
  } else {
    servItem.append(servPanel);
  }
}

// Actualizar la ubicación cuando se cruza el punto de quiebre.
escritorio.addEventListener('change', ubicarPanel);
ubicarPanel();

// Fin de la zona 4: ubicación responsive del panel de Servicios


// ============================================================================
// 5. CIERRE DE PANELES DESPLEGABLES
// Inicio: cerrar los otros desplegables cuando el usuario pulsa fuera
// o abre un panel diferente.
// ============================================================================

// Botones que controlan los paneles de Servicios e Idioma.
const selectorBotones =
  '[data-bs-target="#servPanel"], [data-bs-target="#langPanel"]';

document.addEventListener('click', (evento) => {
  // Ignora los clics que genera este mismo código.
  if (!evento.isTrusted) return;

  const destino = evento.target as Element;
  const botonPulsado = destino.closest(selectorBotones);

  // Un toque en el fondo del panel no lo cierra.
  const enPanel = destino.closest('#servPanel, #langPanel');
  if (enPanel && !destino.closest('a, button')) return;

  // Cierra todos los paneles excepto el correspondiente al botón pulsado.
  document
    .querySelectorAll<HTMLButtonElement>(selectorBotones)
    .forEach((boton) => {
      if (boton === botonPulsado) return;

      if (boton.getAttribute('aria-expanded') === 'true') {
        boton.click();
      }
    });
});

// Fin de la zona 5: cierre de paneles desplegables


/*
===============================================================================
FIN DE LA LÓGICA DEL HEADER
===============================================================================
*/
