/* Configuración de la página de prueba del clic tras un error (P230).
   El envío se cuenta en la página; no sale a ningún servidor. */
window.FORMKIT_CONFIG = {};
window.FORMKIT_CATALOGOS = { areas: { filas: ['Dirección de Prueba Uno', 'Dirección de Prueba Dos'], fuente: 'Catálogo ficticio de prueba', es_ficticio: true } };
window.FORMKIT_OPCIONES = { enviar: () => { window.envios = (window.envios || 0) + 1; return Promise.resolve({ ok: true, folio: 'PRB-0001' }); } };
