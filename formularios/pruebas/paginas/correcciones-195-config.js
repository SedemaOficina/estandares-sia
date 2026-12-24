/* Configuración de la página de pruebas de la versión 1.9.5 (P251).
   Datos ficticios; el envío se cuenta en la página y no sale a ningún servidor. */
window.FORMKIT_CONFIG = { masUsadas: { minOpciones: 6 } };
window.FORMKIT_OPCIONES = { enviar: (payload) => { window.envios = (window.envios || 0) + 1; window.ultimo = payload; return Promise.resolve({ ok: true, folio: 'PRB-0195' }); } };
window.FORMKIT_CATALOGOS = {
  areas: Array.from({ length: 12 }, (_, i) => ({ nombre: `Área de Prueba ${String.fromCharCode(65 + i)}`, valor: `AP${i + 1}` })),
  cortas: ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco']
};
/* El uso de una persona ficticia: por clave, por nombre y ya ordenado. AP99 ya no está en la lista; AP5, un solo uso. */
window.FORMKIT_MAS_USADAS = {
  area: { AP7: 14, 'Área de Prueba C': 6, AP99: 20, AP5: 1, AP11: 6, AP2: 3 },
  corta: { Tres: 9 },
  mes: ['Diciembre', 'Enero'],
  alcaldia: { Tlalpan: 5, Iztapalapa: 8 }
};
