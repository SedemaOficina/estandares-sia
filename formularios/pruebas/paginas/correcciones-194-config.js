/* Configuración de la página de pruebas de la versión 1.9.4 (P238 a P240 y P246 a P250).
   El envío se cuenta en la página; no sale a ningún servidor. */
window.FORMKIT_CONFIG = {};
window.FORMKIT_OPCIONES = {
  enviar: (payload) => { window.envios = (window.envios || 0) + 1; window.ultimo = payload.datos; return Promise.reject({ errores: [{ mensaje: 'Rechazo de prueba.' }] }); }
};
