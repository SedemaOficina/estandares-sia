/* avisos.config.js · Lo propio de este sistema. Modelo para copiar: de tú, con imagen. */
window.AVISOS_CONFIG = {
  nombre: 'Préstamo de herramienta para huertos',
  clave: 'huertos',                  // nombre corto: separa lo que guarda este sistema de los demás
  version: '0.1',
  trato: 'tu',                       // 'tu' o 'usted'
  inicio: 'index.html',              // a dónde lleva «Ir al inicio»
  raiz: '/huertos/',                 // la carpeta del sistema en el servidor; la usa 404.html
  logo: { src: '../../formularios/codigo/imagenes/logotipo-sedema.png', alt: 'Gobierno de la Ciudad de México · Secretaría del Medio Ambiente' },
  imagen: 'ilustracion.svg',         // opcional; solo para 404.html y mantenimiento.html. En las demás va en sistema.css
  soporte: { correo: 'soporte@ejemplo.local', horario: 'Lunes a viernes, de 9:00 a 15:00' },
  urlVersion: 'VERSION'              // archivo con el número de versión; sin él, no se avisa de versiones nuevas
};
