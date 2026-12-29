type Idioma = 'es' | 'en';
type CanalEnvio = 'whatsapp' | 'gmail';

const CORREO_AGENCIA = 'noborpublicidad@gmail.com';
const TELEFONO_WHATSAPP_NOBOR = '5355635848';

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
  // Si rellena ambos o solo teléfono → WhatsApp
  if (telefono) return 'whatsapp';
  // Si solo rellena email → Gmail
  if (email) return 'gmail';
  return null;
}

function mostrarAviso(formulario: HTMLFormElement, idioma: Idioma): void {
  const texto =
    idioma === 'en'
      ? 'Please enter at least a phone number or an email address so we can call you back.'
      : 'Por favor, ingresa al menos tu teléfono o tu correo electrónico para poder contactarte.';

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

function construirMensajeLlamada(
  nombre: string,
  email: string,
  telefono: string,
  idioma: Idioma
): string {
  const nombreFinal = nombre || (idioma === 'en' ? 'a visitor' : 'un visitante');

  const lineas =
    idioma === 'en'
      ? [
          'Hi Nobor team!',
          `My name is ${nombreFinal} and I'd like to request a call.`,
          telefono ? `Phone: ${telefono}` : '',
          email ? `Email: ${email}` : '',
        ]
      : [
          '¡Hola equipo de Nobor!',
          `Soy ${nombreFinal} y me gustaría solicitar una llamada.`,
          telefono ? `Teléfono: ${telefono}` : '',
          email ? `Correo: ${email}` : '',
        ];

  return lineas.filter(Boolean).join('\n');
}

function construirUrlGmail(nombre: string, cuerpo: string, idioma: Idioma): string {
  const nombreFinal = nombre || (idioma === 'en' ? 'Visitor' : 'Visitante');
  const asunto =
    idioma === 'en'
      ? `Call request from ${nombreFinal} - Nobor`
      : `Solicitud de llamada de ${nombreFinal} - Nobor`;

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: CORREO_AGENCIA,
    su: asunto,
    body: cuerpo,
  });

  return `https://mail.google.com/mail/?${params.toString()}`;
}

document.querySelectorAll<HTMLFormElement>('.nobor-cta-form').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const datos = new FormData(formulario);
    const idioma = detectarIdioma(formulario);
    const nombre = limpiarCampo(datos.get('nombre'));
    const email = limpiarCampo(datos.get('email'));
    const telefono = limpiarCampo(datos.get('telefono'));

    const canal = resolverCanal(telefono, email);
    if (!canal) {
      mostrarAviso(formulario, idioma);
      return;
    }

    limpiarAviso(formulario);

    const mensaje = construirMensajeLlamada(nombre, email, telefono, idioma);

    if (canal === 'whatsapp') {
      const urlWhatsApp = `https://wa.me/${TELEFONO_WHATSAPP_NOBOR}?text=${encodeURIComponent(mensaje)}`;
      window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
      return;
    }

    const urlGmail = construirUrlGmail(nombre, mensaje, idioma);
    window.open(urlGmail, '_blank', 'noopener,noreferrer');
  });
});

export {};