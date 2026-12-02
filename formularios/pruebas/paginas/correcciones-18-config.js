/* Configuración de la página de prueba de las piezas 1.8.
   El envío es simulado y tarda lo que diga window.__espera (para ver «Enviando…»). */
window.FORMKIT_CONFIG = {};
window.FORMKIT_CATALOGOS = {};
window.FORMKIT_OPCIONES = {
  enviar: (payload) => new Promise((ok) => setTimeout(() => { window.__enviados = (window.__enviados || 0) + 1; ok({ folio: 'PRUEBA-18' }); }, window.__espera || 0))
};
