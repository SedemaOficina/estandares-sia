/* acceso.config.js · Lo propio de este sistema. Modelo para copiar: sistema interno, de tú, con correo encendido. */
window.ACCESO_CONFIG = {
  siglas: 'PHU',
  nombre: 'Préstamo de herramienta para huertos',
  trato: 'tu',                       // 'tu' o 'usted'
  cuenta: 'correo',                  // con qué se entra: 'correo', 'curp' o 'usuario'
  correo: true,                      // false mientras el SIA no encienda el correo: queda la contraseña temporal
  inicio: 'dentro.html',             // a dónde se va al entrar
  pagina: 'index.html',              // esta página: aquí regresa sesion.js cuando la sesión termina
  logo: { src: '../../formularios/codigo/imagenes/logotipo-sedema.png', alt: 'Gobierno de la Ciudad de México · Secretaría del Medio Ambiente' },
  ilustracion: 'ilustracion.svg',    // opcional: sin ella, la página va en una columna
  sinCuenta: 'Pídela a la administración del sistema.', // o crearCuenta: { texto: 'Créala aquí', href: 'cuenta.html' }
  soporte: { correo: 'soporte@ejemplo.local', horario: 'Lunes a viernes, de 9:00 a 15:00' },
  contrasena: { minimo: 10, letrasYNumeros: true, sinCuenta: true } // las mismas reglas que revisa el servidor
};
