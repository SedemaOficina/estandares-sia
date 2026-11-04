/* Configuración de la página de prueba de las correcciones 1.7.
   El catálogo «promoventes» no está al cargar: la prueba lo agrega después,
   como cuando llega del servidor. */
window.FORMKIT_CONFIG = {};
window.FORMKIT_CATALOGOS = {};
window.FORMKIT_OPCIONES = {
  enviar: (payload) => { window.__payload = JSON.parse(JSON.stringify({ datos: payload.datos })); return Promise.resolve({ folio: 'PRUEBA-17' }); }
};
