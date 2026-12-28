/* ==========================================================================
   INICIO: SECCIÓN HERO (.hero)
   Configura los retrasos del resaltado, espera la carga de fuentes y dispara
   la animación definida en home.css.
   ========================================================================== */

// --- INICIO: Animación de palabras resaltadas ---
const hero = document.querySelector<HTMLElement>('.hero');

if (hero) {
  // Cada palabra empieza un poco después de la anterior
  hero.querySelectorAll<HTMLElement>('.resaltado').forEach((palabra, i) => {
    palabra.style.setProperty('--retraso', `${0.3 + i * 0.5}s`);
  });

  hero.classList.add('preparado');

  // Espera a la fuente para que las cajas tengan el tamaño correcto
  void document.fonts.ready.then(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => hero.classList.add('animar'));
    });
  });
}
// --- FIN: Animación de palabras resaltadas ---

/* ==========================================================================
   FIN: SECCIÓN HERO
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
   INICIO: EXPORTACIÓN DE MÓDULO
   Mantiene el archivo tratado como módulo ES/TypeScript.
   ========================================================================== */
export {};
/* ==========================================================================
   FIN: EXPORTACIÓN DE MÓDULO
   ========================================================================== */