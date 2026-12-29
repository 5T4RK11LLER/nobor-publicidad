import L from 'leaflet';

type Idioma = 'es' | 'en';
type CanalEnvio = 'whatsapp' | 'gmail';

const CORREO_AGENCIA = 'noborpublicidad@gmail.com';
const TELEFONO_WHATSAPP_CONTACTO = '5355635848'; // +53 55635848

function detectarIdioma(formulario: HTMLFormElement): Idioma {
  const atributo = formulario.dataset.lang?.toLowerCase();
  if (atributo === 'en' || atributo === 'es') return atributo;

  const langHtml = document.documentElement.lang?.toLowerCase();
  if (langHtml.startsWith('en')) return 'en';

  const ruta = `${window.location.pathname}${window.location.hash}`.toLowerCase();
  const segmentos = ruta.split('/').filter(Boolean);
  return segmentos.includes('en') ? 'en' : 'es';
}

function limpiarCampo(valor: FormDataEntryValue | null): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

function resolverCanal(telefono: string, email: string): CanalEnvio | null {
  // Si hay teléfono (solo o junto con correo), prioriza WhatsApp
  if (telefono) return 'whatsapp';
  // Si solo hay correo, envía por Gmail
  if (email) return 'gmail';
  return null;
}

function mostrarAviso(formulario: HTMLFormElement, idioma: Idioma): void {
  const texto =
    idioma === 'en'
      ? 'Please enter at least a phone number or an email address.'
      : 'Por favor, ingresa al menos tu teléfono o tu correo electrónico.';

  const alerta = formulario.querySelector<HTMLElement>('[data-contact-error]');
  if (alerta) {
    alerta.textContent = texto;
    alerta.hidden = false;
    return;
  }

  window.alert(texto);
}

function limpiarAviso(formulario: HTMLFormElement): void {
  const alerta = formulario.querySelector<HTMLElement>('[data-contact-error]');
  if (alerta) {
    alerta.textContent = '';
    alerta.hidden = true;
  }
}

function construirMensaje(
  datos: FormData,
  idioma: Idioma
): { nombre: string; texto: string } {
  const nombre = limpiarCampo(datos.get('nombre')) || (idioma === 'en' ? 'a visitor' : 'un visitante');
  const email = limpiarCampo(datos.get('email'));
  const telefono = limpiarCampo(datos.get('telefono'));
  const origen = limpiarCampo(datos.get('origen'));
  const mensaje = limpiarCampo(datos.get('mensaje'));

  const lineas =
    idioma === 'en'
      ? [
          'Hi Nobor team!',
          `My name is ${nombre} and I'd like to request a free consultation.`,
          telefono ? `Phone: ${telefono}` : '',
          email ? `Email: ${email}` : '',
          origen ? `How they found us: ${origen}` : '',
          mensaje ? `\nMessage:\n${mensaje}` : '',
        ]
      : [
          '¡Hola equipo de Nobor!',
          `Soy ${nombre} y me gustaría solicitar una consulta gratuita.`,
          telefono ? `Teléfono: ${telefono}` : '',
          email ? `Correo: ${email}` : '',
          origen ? `Cómo nos conoció: ${origen}` : '',
          mensaje ? `\nMensaje:\n${mensaje}` : '',
        ];

  return {
    nombre,
    texto: lineas.filter(Boolean).join('\n'),
  };
}

function construirUrlGmail(nombre: string, cuerpo: string, idioma: Idioma): string {
  const asunto =
    idioma === 'en'
      ? `Consultation from ${nombre} - Nobor`
      : `Consulta de ${nombre} - Nobor`;

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: CORREO_AGENCIA,
    su: asunto,
    body: cuerpo,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

// Sin servidor: WhatsApp si hay teléfono (o ambos), Gmail si solo hay correo
document.querySelectorAll<HTMLFormElement>('.consulta').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const datos = new FormData(formulario);
    const idioma = detectarIdioma(formulario);
    const telefono = limpiarCampo(datos.get('telefono'));
    const email = limpiarCampo(datos.get('email'));
    const canal = resolverCanal(telefono, email);

    if (!canal) {
      mostrarAviso(formulario, idioma);
      return;
    }

    limpiarAviso(formulario);

    const { nombre, texto } = construirMensaje(datos, idioma);

    if (canal === 'whatsapp') {
      const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP_CONTACTO}?text=${encodeURIComponent(texto)}`;
      window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
      return;
    }

    const urlGmail = construirUrlGmail(nombre, texto, idioma);
    window.open(urlGmail, '_blank', 'noopener,noreferrer');
  });
});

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

export {};