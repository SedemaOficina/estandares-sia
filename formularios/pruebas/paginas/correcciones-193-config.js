/* Configuración de la página de pruebas de la versión 1.9.3 (P235 a P237).
   El envío se cuenta en la página; no sale a ningún servidor. */
window.FORMKIT_CONFIG = {};
window.FORMKIT_OPCIONES = { enviar: () => { window.envios = (window.envios || 0) + 1; return Promise.resolve({ ok: true, folio: 'PRB-0193' }); } };
