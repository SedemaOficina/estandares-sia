/* SOLO PRUEBAS: provoca cada caso para verlo desde el menú de pruebas. No va en la entrega. */
(() => {
  const A = window.AVISOS, S = window.Sistema, c = A.configuracion, tu = c.trato === 'tu', lugar = document.getElementById('pantalla'), main = document.getElementById('contenido');
  const original = { ...S }, pide = window.fetch.bind(window), falla = (x) => async () => { throw Object.assign(new Error('simulada'), x); };
  const hora = (min) => new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(Date.now() + min * 60000));
  const hoy = () => new Date().toLocaleString('sv-SE', { timeZone: 'America/Mexico_City' }).slice(0, 10);
  const periodo = () => { const a = hora(40), b = hora(100); return b > a ? `${hoy()} ${a}-${b}` : `${hoy()} ${hora(0)}-23:59`; };
  const escribe = (f) => { const x = f.elements.uso; x.focus(); x.value = 'Sembrar hortalizas'; x.dispatchEvent(new Event('input', { bubbles: true })); return f; };
  const envioLento = (llego) => { S.llego = llego; S.envia = falla({ message: 'plazo' }); const f = escribe(S.solicitud()); f.querySelector('[type=submit]').click(); };
  /* Las dos páginas que pone el servidor se ven dentro de la pantalla, para no perder el menú. */
  const fija = (f) => { A.quita(); const m = document.createElement('iframe'); m.src = `${tu ? '' : 'usted/'}${f}`; m.title = f; m.style.cssText = 'width:100%;height:46rem;border:0'; lugar.replaceChildren(m); };
  const PASOS = {
    lista: () => S.lista(), solicitud: () => { S.solicitud(); }, consulta: () => { S.consulta(); },
    direccion: () => fija('404.html'), 'mantenimiento-fija': () => fija('mantenimiento.html'),
    registro: () => A.noEncontrado({ que: 'ese préstamo', folio: 'PRUEBA-9999', hacer: [['Ver los préstamos', () => S.lista()]] }),
    falla: () => { S.trae = falla({ respuesta: 500 }); S.lista(); },
    mantenimiento: () => { S.trae = falla({ respuesta: 503 }); S.lista(); },
    navegador: () => { lugar.replaceChildren(); window.ARRANQUE_VIEJO(); },
    internet: () => { S.trae = falla({ sinRespuesta: true }); S.lista(); },
    tarda: () => { c.tardaMs = 100; S.trae = () => new Promise(() => {}); S.lista(); },
    'sin-red': () => { escribe(S.solicitud()); window.dispatchEvent(new Event('offline')); },
    'con-red': () => { escribe(S.solicitud()); window.dispatchEvent(new Event('offline')); window.dispatchEvent(new Event('online')); },
    reviso: () => envioLento(() => new Promise(() => {})), 'no-llego': () => envioLento(async () => false), 'no-se-sabe': () => envioLento(falla({})),
    archivo: () => { const f = escribe(S.solicitud()); A.noTerminoDeSubir(f, { documento: tu ? 'Tu identificación' : 'La identificación', van: 3250585, de: 8493465, continua: () => {} }); },
    consultar: () => { S.busca = falla({ respuesta: 500 }); S.consulta()(); },
    atendida: () => { S.solicitud(); A.yaLoAtendio({ titulo: 'Zutano Ejemplo ya revisó esta solicitud', texto: 'La marcó como aprobada hoy a las 10:15.', hacer: [['Ver la solicitud', () => A.cierraVentana()], ['Volver a la lista', () => { A.cierraVentana(); S.lista(); }]] }); },
    'mantenimiento-aviso': () => { S.solicitud(); sessionStorage.removeItem(`${c.clave}.mantenimiento.visto`); A.programaMantenimiento(periodo()); },
    version: () => { S.solicitud(); window.fetch = async (u, o) => (u === c.urlVersion ? new Response('0.2') : pide(u, o)); return A.revisaVersion(true); }
  };
  const p = (clave, nombre, prueba) => ({ clave, nombre, persona: 'nadie', prueba });
  const k = (clave, etapa, nombre, pantalla, prueba, debe) => ({ clave, etapa, nombre, persona: 'nadie', pantalla, prueba, debe });
  const conf = {
    sistema: `ejemplo-${c.clave}`, personas: [{ clave: 'nadie', nombre: 'Fulana de Tal', papel: tu ? 'Pública' : 'Personal' }],
    pantallas: [p('lista', 'Préstamos', 'Ver la lista.'), p('solicitud', 'Solicitud', 'Escribir algo.'), p('consulta', 'Consulta', 'Consultar el folio.')],
    casos: [
      k('direccion', 'Páginas completas', 'La página no existe', 'lista', 'Leer.', 'Lleva al inicio.'), k('registro', 'Páginas completas', 'No se encontró el registro', 'lista', 'Leer.', 'Dice igual si es de otra persona.'),
      k('falla', 'Páginas completas', 'El sistema falló', 'lista', 'Intentar de nuevo.', 'Dice qué pasó con lo ya enviado.'), k('mantenimiento', 'Páginas completas', 'En mantenimiento', 'lista', 'Leer.', 'Dice cuándo regresar.'),
      k('mantenimiento-fija', 'Páginas completas', 'En mantenimiento, con el sistema apagado', 'lista', 'Leer.', 'Abre sin el sistema.'), k('navegador', 'Páginas completas', 'El navegador no puede', 'lista', 'Leer.', 'Dice qué navegador usar.'),
      k('internet', 'Conexión', 'Sin internet al abrir', 'lista', 'Intentar de nuevo.', 'Al volver, carga sola.'), k('tarda', 'Conexión', 'Está tardando', 'lista', 'Leer.', 'Sigue intentando.'),
      k('sin-red', 'Conexión', 'Se fue el internet', 'solicitud', 'Seguir escribiendo.', 'Lo escrito sigue ahí.'), k('con-red', 'Conexión', 'Volvió el internet', 'solicitud', 'Leer.', 'Se quita con la ✕.'),
      k('reviso', 'Envío', 'Revisando si llegó', 'solicitud', 'Esperar.', 'No deja enviar dos veces.'), k('no-llego', 'Envío', 'No llegó', 'solicitud', 'Enviar otra vez.', 'Lo escrito sigue ahí.'),
      k('no-se-sabe', 'Envío', 'No se pudo revisar si llegó', 'solicitud', 'Leer.', 'Dice dónde revisar.'), k('archivo', 'Envío', 'El archivo no terminó de subir', 'solicitud', 'Continuar.', 'Dice cuánto va.'),
      k('consultar', 'Envío', 'No se pudo consultar', 'consulta', 'Intentar de nuevo.', 'No dice que no exista.'), k('atendida', 'Envío', 'Otra persona ya lo atendió', 'solicitud', 'Elegir.', 'Dice quién y cuándo.'),
      k('mantenimiento-aviso', 'Avisos', 'Viene mantenimiento', 'solicitud', 'Quitarlo.', 'No vuelve en esta visita.'), k('version', 'Avisos', 'Hay una versión nueva', 'solicitud', 'Leer.', 'No sale con algo a medias.')],
    abrir({ pantalla, caso }) {
      Object.assign(S, original); window.fetch = pide; c.tardaMs = 10000; A.cierraVentana(); A.enviado(); A.programaMantenimiento('');
      ['sin-red', 'con-red', 'version'].forEach(A.quitaFranja); delete main.dataset.sistema; main.querySelectorAll(':scope > .sis').forEach((x) => x.remove());
      return PASOS[caso || pantalla]();
    }
  };
  const e = MenuPruebas.iniciar(conf);
  if (e) conf.abrir(e);
})();
