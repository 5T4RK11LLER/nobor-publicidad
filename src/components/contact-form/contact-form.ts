// Sin servidor: abre el correo del visitante con los datos ya escritos
document.querySelectorAll<HTMLFormElement>('.consulta').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
 
    const datos = new FormData(formulario);
    const asunto = `Consulta de ${datos.get('nombre')}`;
    const cuerpo = [
      `Nombre: ${datos.get('nombre')}`,
      `Email: ${datos.get('email')}`,
      `Teléfono: ${datos.get('telefono')}`,
      '',
      `${datos.get('mensaje')}`,
    ].join('\n');
 
    window.location.href =
      `mailto:noborpublicidad@gmail.com?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });
});
 
export {};