// Sin servidor: abre el correo del visitante con los datos ya escritos
document.querySelectorAll<HTMLFormElement>('.consulta').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const datos = new FormData(formulario);
    const asunto = `Consulta de ${datos.get('nombre')}`;
    const origen = datos.get('origen');
    const cuerpo = [
      `Nombre: ${datos.get('nombre')}`,
      `Email: ${datos.get('email')}`,
      `Teléfono: ${datos.get('telefono')}`,
      // Solo existe en la página de contacto
      ...(origen ? [`Cómo nos conoció: ${origen}`] : []),
      '',
      `${datos.get('mensaje')}`,
    ].join('\n');

    window.location.href =
      `mailto:noborpublicidad@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });
});

export {};

import L from 'leaflet';

const contenedor = document.querySelector<HTMLElement>('#mapa');

if (contenedor) {
  // Sustituye por las coordenadas exactas de la oficina
  const oficina: L.LatLngTuple = [20.033665277587783, -75.81626128418795];

  const mapa = L.map(contenedor, { scrollWheelZoom: false }).setView(oficina, 16);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(mapa);

     // Usa la misma imagen del logo del header
  const rutaLogo = document.querySelector<HTMLImageElement>('.navbar-brand img')?.src ?? '';

  const pin = L.divIcon({
    className: 'pin-nobor',
    html: `<span><img src="${rutaLogo}" alt=""></span>`,
    iconSize: [52, 64],
    iconAnchor: [26, 63], // la punta señala el lugar
  });

  const abrirGoogleMaps = (): void => {
    const url = `https://www.google.com/maps/search/?api=1&query=${oficina[0]},${oficina[1]}`;
    window.open(url, '_blank', 'noopener');
  };

  L.marker(oficina, { icon: pin, title: 'Abrir en Google Maps' })
    .addTo(mapa)
    .on('click', abrirGoogleMaps)
    .on('keypress', abrirGoogleMaps);

  mapa.on('click', abrirGoogleMaps);
}