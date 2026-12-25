/* pruebas.config.js · Lo que se puede probar en este sistema. Solo en la versión de prueba; no va en la entrega. */
(() => {
  /* Con qué solicitudes ficticias arranca cada caso. */
  const DATOS = { vacio: [], revision: ['H-001'], observada: ['H-002'], entregar: ['H-003'], vencida: ['H-004'] };

  const configuracion = {
    sistema: 'ejemplo-huertos',
    personas: [
      { clave: 'publico', nombre: 'Sin sesión', papel: 'Público' },
      { clave: 'solicita', nombre: 'Fulana de Tal', papel: 'Solicitante', nota: 'Pide herramienta para su huerto.' },
      { clave: 'revisa', nombre: 'Zutano Ejemplo', papel: 'Revisión', nota: 'Aprueba o pide correcciones.' },
      { clave: 'almacen', nombre: 'Mengana Prueba', papel: 'Almacén', nota: 'Entrega y recibe la herramienta.' },
      { clave: 'admin', nombre: 'Perengano Muestra', papel: 'Administración', nota: 'Cuida el catálogo.' }
    ],
    pantallas: [
      { clave: 'inicio', nombre: 'Inicio', persona: 'publico', prueba: 'Lo primero que ve cualquiera.' },
      { clave: 'nueva', nombre: 'Nueva solicitud', persona: 'solicita', prueba: 'Llenar y enviar. «Menú de pruebas» la llena con datos ficticios.' },
      { clave: 'mias', nombre: 'Mis solicitudes', persona: 'solicita', prueba: 'Ver en qué va cada solicitud.' },
      { clave: 'bandeja', nombre: 'Solicitudes por revisar', persona: 'revisa', prueba: 'Abrir una solicitud.' },
      { clave: 'revisar', nombre: 'Revisar solicitud', persona: 'revisa', prueba: 'Aprobar o pedir una corrección.' },
      { clave: 'entregas', nombre: 'Entregas y devoluciones', persona: 'almacen', prueba: 'Registrar una entrega y una devolución.' },
      { clave: 'catalogo', nombre: 'Catálogo de herramienta', persona: 'admin', prueba: 'Consultar la herramienta que se presta.' }
    ],
    casos: [
      { clave: 'vacio', etapa: 'Solicitud', nombre: 'Persona sin solicitudes', persona: 'solicita', pantalla: 'mias', prueba: 'La lista vacía.', debe: 'Dice que no hay solicitudes y ofrece pedir herramienta.' },
      { clave: 'observada', etapa: 'Solicitud', nombre: 'Con observaciones', persona: 'solicita', pantalla: 'mias', prueba: 'Leer la observación y reenviar.', debe: 'La solicitud vuelve a «En revisión».' },
      { clave: 'revision', etapa: 'Revisión', nombre: 'Una solicitud por revisar', persona: 'revisa', pantalla: 'revisar', prueba: 'Aprobarla.', debe: 'Dice que sigue la entrega y sale de la lista.' },
      { clave: 'sin-pendientes', etapa: 'Revisión', nombre: 'Nada por revisar', persona: 'revisa', pantalla: 'bandeja', prueba: 'La lista vacía.', debe: 'Dice que no hay solicitudes por revisar.' },
      { clave: 'entregar', etapa: 'Préstamo', nombre: 'Lista para entregar', persona: 'almacen', pantalla: 'entregas', prueba: 'Registrar la entrega.', debe: 'Pasa a «Prestada».' },
      { clave: 'vencida', etapa: 'Préstamo', nombre: 'Préstamo vencido', persona: 'almacen', pantalla: 'entregas', prueba: 'Registrar la devolución.', debe: 'Se ve que venció ayer y, al devolverla, sale de la lista.' }
    ],
    recorridos: [
      { clave: 'completo', nombre: 'Un préstamo de principio a fin', nota: 'Cada paso, con la persona que lo hace.', paradas: [
        { pantalla: 'nueva', nombre: 'Pedir la herramienta', prueba: 'Llenar y enviar la solicitud.', debe: 'Aparece en «Mis solicitudes».' },
        { caso: 'revision', nombre: 'Aprobar la solicitud' },
        { caso: 'entregar', nombre: 'Entregar la herramienta' },
        { caso: 'vencida', nombre: 'Recibirla de regreso' }
      ] }
    ],
    respuestas: [
      { clave: 'normal', nombre: 'Normal' },
      { clave: 'falla', nombre: 'Falla al guardar', nota: 'Para ver el aviso y que no se pierda lo escrito.' },
      { clave: 'lento', nombre: 'Responde lento', nota: 'Tarda cuatro segundos.' }
    ],
    opciones: [
      { clave: 'sin-obligatorias', nombre: 'Saltar las preguntas obligatorias', nota: 'Para avanzar sin llenar.', pantallas: ['nueva'] }
    ],
    acciones: ({ pantalla }) => (pantalla === 'nueva' ? [['Llenar con datos ficticios', () => {
      document.getElementById('huerto').value = 'Huerto Las Pruebas';
      document.getElementById('herramienta').value = 'Pala';
    }]] : []),
    abrir({ persona, pantalla, caso, opciones }) {
      Sistema.abre(persona, pantalla, caso ? DATOS[caso] || [] : null);
      obligatorias(opciones);
    },
    alCambiar: ({ opciones }) => obligatorias(opciones),
    guardado: () => `Se borra lo que capturaste en esta prueba (${Sistema.cuantas()} solicitudes) y vuelven las cuatro de ejemplo.`,
    reiniciar: () => Sistema.reinicia()
  };

  function obligatorias(opciones) {
    document.querySelectorAll('#huerto, #herramienta').forEach((c) => { c.required = !opciones['sin-obligatorias']; });
  }

  const e = MenuPruebas.iniciar(configuracion);
  if (e) { Sistema.arranca(); configuracion.abrir(e); }
})();
