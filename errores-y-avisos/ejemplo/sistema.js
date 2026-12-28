/* sistema.js · El sistema inventado: tres pantallas que muestran cómo se llama a cada aviso. */
(() => {
  const A = window.AVISOS = Avisos.iniciar(), tu = A.configuracion.trato === 'tu', lugar = document.getElementById('pantalla'), { el, boton } = Avisos.piezas;
  const S = window.Sistema = { trae: async () => PRESTAMOS, envia: async () => ({ folio: 'PRUEBA-0007' }), llego: async () => false, busca: async () => true };
  const PRESTAMOS = [['PRUEBA-0001', 'Pala de jardín'], ['PRUEBA-0002', 'Regadera de 10 litros'], ['PRUEBA-0003', 'Tijeras de poda']];
  const pinta = (titulo, ...hijos) => lugar.replaceChildren(el('section', { class: 'tarjeta' }, el('h2', { class: 'titulo-paso' }, titulo), hijos));

  S.lista = async () => {
    A.quita(); pinta('Préstamos', el('p', { class: 'texto-gris' }, 'Cargando…'));
    try { const datos = await A.cargando(() => S.trae()); pinta('Préstamos', el('ul', {}, datos.map(([f, q]) => el('li', {}, `${q} · ${f}`)))); } catch (e) { if (!e.avisado) throw e; }
  };
  S.solicitud = () => {
    A.quita(); A.enviado();
    const forma = el('form', { action: '#', method: 'post', novalidate: true, 'data-formkit': 'manual' },
      el('p', { class: 'aviso aviso-bloqueo estado-envio', 'data-estado-envio': true, role: 'alert', tabindex: '-1', hidden: true }, Avisos.piezas.icono('error'), el('span', { class: 'aviso-texto' })),
      el('div', { class: 'campo', 'data-campo': 'uso', 'data-requerido': true, 'data-uso': 'Elegir la herramienta.' }, el('label', { class: 'etiqueta', for: 'uso' }, tu ? '¿Para qué la necesitas?' : '¿Para qué se pide?'), el('input', { class: 'control', id: 'uso', name: 'uso', maxlength: 120 })),
      el('button', { type: 'submit', class: 'btn btn-primario', 'data-accion': 'enviar' }, tu ? 'Enviar solicitud' : 'Guardar solicitud'));
    pinta(tu ? 'Pide una herramienta' : 'Registrar una solicitud', forma);
    const llego = () => { A.enviado(); pinta('Solicitud recibida', el('p', {}, 'Folio: PRUEBA-0007')); };
    FormKit.iniciar(forma, { enviar: (p, o) => S.envia(p, o), alEnviar: llego,
      alFallar: (e) => A.revisaSiLlego(e, forma, { que: tu ? 'tu solicitud' : 'la solicitud', donde: '«Préstamos»', comprueba: () => S.llego(), llego }) });
    return forma;
  };
  S.consulta = () => {
    A.quita(); const respuesta = el('div', { role: 'status' });
    const busca = async () => {
      respuesta.replaceChildren();
      try { respuesta.append(el('p', {}, await S.busca() ? 'El préstamo está vigente.' : 'No hay un préstamo con ese folio.')); } catch (e) { A.noSePudoConsultar(respuesta, { que: 'si el préstamo está vigente', reintenta: busca }); }
    };
    pinta('Consultar un préstamo', el('p', {}, 'Folio: PRUEBA-0002'), el('p', {}, boton('Consultar', busca)), respuesta); return busca;
  };
})();
