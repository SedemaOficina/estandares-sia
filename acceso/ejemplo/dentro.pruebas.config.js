/* SOLO PRUEBAS: provoca los casos de la sesión para el menú de pruebas. No va en la entrega. */
(() => {
  const A = window.AVISOS, Z = window.SESION, S = window.SesionSimulada, nota = document.getElementById('nota');
  const queda = async (s, maximo = false) => { await Z.lista; S.hasta = Date.now() + s * 1000; S.maximo = maximo; Z.prueba(s * 1000, maximo); };
  const escribe = () => { nota.focus(); nota.value = 'Entregar dos palas'; nota.dispatchEvent(new Event('input', { bubbles: true })); };
  const termina = async () => { escribe(); await queda(0); Z.termina(); };
  const PASOS = {
    dentro: () => {}, 'por-cerrarse': () => queda(119), maximo: () => { escribe(); return queda(119, true); }, 'a-medias': termina,
    'no-coincide': async () => { await termina(); const f = A.abierta().querySelector('form'); f.elements.contrasena.value = 'otra'; f.querySelector('[type=submit]').click(); },
    permiso: () => Z.sinPermiso({ perfil: 'Consulta' })
  };
  const k = (clave, nombre, prueba, debe) => ({ clave, etapa: 'Sesión', nombre, persona: 'fulana', pantalla: 'dentro', prueba, debe });
  const conf = {
    sistema: `ejemplo-sesion-${Z.configuracion.trato}`, personas: [{ clave: 'fulana', nombre: 'Fulana de Tal', papel: 'Personal' }],
    pantallas: [{ clave: 'dentro', nombre: 'Una página de adentro', persona: 'fulana', prueba: 'Escribir una nota.' }],
    casos: [k('por-cerrarse', 'Por cerrarse', 'Elegir «Seguir aquí».', 'La cuenta empieza otra vez.'), k('maximo', 'Llegó a las 12 horas', 'Elegir «Entendido».', 'No se puede alargar.'),
      k('a-medias', 'Terminó con algo a medias', 'Entrar con «ejemplo».', 'La nota escrita sigue ahí.'), k('no-coincide', 'La contraseña no coincide', 'Corregirla.', 'El error está junto al campo.'),
      k('permiso', 'El perfil no abre esta sección', 'Leer.', 'Dice a quién pedir el acceso.')],
    async abrir({ pantalla, caso }) { A.cierraVentana(); A.quita(); A.enviado(); nota.value = ''; await queda(3600); return PASOS[caso || pantalla](); }
  };
  const e = MenuPruebas.iniciar(conf);
  if (e) conf.abrir(e);
})();
