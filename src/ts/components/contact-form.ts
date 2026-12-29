type Apartado = 'edicion' | 'marketing' | 'diseno-web';
type Idioma = 'es' | 'en';
type CanalEnvio = 'whatsapp' | 'gmail';

interface ConfiguracionArea {
  tituloEs: string;
  tituloEn: string;
  telefono: string;
}

const CORREO_AGENCIA = 'noborpublicidad@gmail.com';

const AREAS: Record<Apartado, ConfiguracionArea> = {
  edicion: {
    tituloEs: 'Edición',
    tituloEn: 'Editing',
    telefono: '5353105163', // +53 53105163
  },
  marketing: {
    tituloEs: 'Marketing',
    tituloEn: 'Marketing',
    telefono: '5355635848', // +53 55635848
  },
  'diseno-web': {
    tituloEs: 'Diseño web',
    tituloEn: 'Web design',
    telefono: '5356530630', // +53 56530630
  },
};

function detectarIdioma(formulario: HTMLFormElement): Idioma {
  const atributo = formulario.dataset.lang?.toLowerCase();
  if (atributo === 'en' || atributo === 'es') return atributo;

  const ruta = `${window.location.pathname}${window.location.hash}`.toLowerCase();
  const segmentos = ruta.split('/').filter(Boolean);
  return segmentos.includes('en') ? 'en' : 'es';
}

function detectarApartado(formulario: HTMLFormElement): Apartado {
  const manual = formulario.dataset.area?.toLowerCase();
  if (manual === 'edicion' || manual === 'edit' || manual === 'about-edit') return 'edicion';
  if (manual === 'marketing' || manual === 'mark' || manual === 'about-mark') return 'marketing';
  if (manual === 'diseno-web' || manual === 'web' || manual === 'about-web') return 'diseno-web';

  const ruta = `${window.location.pathname}${window.location.hash}`.toLowerCase();
  if (ruta.includes('about-edit')) return 'edicion';
  if (ruta.includes('about-mark')) return 'marketing';
  if (ruta.includes('about-web')) return 'diseno-web';

  return 'diseno-web';
}

function limpiarCampo(valor: FormDataEntryValue | null): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

function resolverCanal(telefono: string, email: string): CanalEnvio | null {
  // Si hay teléfono (solo o junto con correo), prioriza WhatsApp
  if (telefono) return 'whatsapp';
  // Si solo hay correo, envía por Gmail/correo
  if (email) return 'gmail';
  return null;
}

function mostrarAvisoContacto(formulario: HTMLFormElement, idioma: Idioma): void {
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

function limpiarAvisoContacto(formulario: HTMLFormElement): void {
  const alerta = formulario.querySelector<HTMLElement>('[data-contact-error]');
  if (alerta) {
    alerta.textContent = '';
    alerta.hidden = true;
  }
}

function construirCuerpoMensaje(
  datos: FormData,
  area: ConfiguracionArea,
  idioma: Idioma
): { nombre: string; texto: string } {
  const nombre = limpiarCampo(datos.get('nombre')) || (idioma === 'en' ? 'a visitor' : 'un visitante');
  const email = limpiarCampo(datos.get('email'));
  const telefono = limpiarCampo(datos.get('telefono'));
  const mensaje = limpiarCampo(datos.get('mensaje'));

  const lineas =
    idioma === 'en'
      ? [
          `Hi ${area.tituloEn} team at Nobor!`,
          `My name is ${nombre} and I'd love to get in touch about a project.`,
          telefono ? `Phone: ${telefono}` : '',
          email ? `Email: ${email}` : '',
          mensaje ? `\nDetails:\n${mensaje}` : '',
        ]
      : [
          `¡Hola equipo de ${area.tituloEs} de Nobor!`,
          `Soy ${nombre} y me gustaría consultarles sobre un proyecto.`,
          telefono ? `Teléfono: ${telefono}` : '',
          email ? `Correo: ${email}` : '',
          mensaje ? `\nMensaje:\n${mensaje}` : '',
        ];

  return {
    nombre,
    texto: lineas.filter(Boolean).join('\n'),
  };
}

function construirUrlGmail(
  area: ConfiguracionArea,
  idioma: Idioma,
  nombre: string,
  cuerpo: string
): string {
  const asunto =
    idioma === 'en'
      ? `Nobor ${area.tituloEn} inquiry from ${nombre}`
      : `Consulta de ${area.tituloEs} (${nombre}) - Nobor`;

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: CORREO_AGENCIA,
    su: asunto,
    body: cuerpo,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

// Sin servidor: prioriza WhatsApp si hay teléfono (o ambos) y Gmail si solo hay correo
document.querySelectorAll<HTMLFormElement>('.consulta').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const datos = new FormData(formulario);
    const idioma = detectarIdioma(formulario);
    const telefono = limpiarCampo(datos.get('telefono'));
    const email = limpiarCampo(datos.get('email'));
    const canal = resolverCanal(telefono, email);

    if (!canal) {
      mostrarAvisoContacto(formulario, idioma);
      return;
    }

    limpiarAvisoContacto(formulario);

    const apartado = detectarApartado(formulario);
    const area = AREAS[apartado];
    const { nombre, texto } = construirCuerpoMensaje(datos, area, idioma);

    if (canal === 'whatsapp') {
      const urlWhatsApp = `https://wa.me/${area.telefono}?text=${encodeURIComponent(texto)}`;
      window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
      return;
    }

    const urlGmail = construirUrlGmail(area, idioma, nombre, texto);
    window.open(urlGmail, '_blank', 'noopener,noreferrer');
  });
});

export {};