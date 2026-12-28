/* SOLO PRUEBAS: pantallas y casos del acceso para el menú de pruebas. No va en la entrega. */
(() => {
  const A = window.ACCESO, S = window.ServidorSimulado, c = A.configuracion;
  const CUENTA = { correo: 'fulana@ejemplo.local', curp: 'PEGJ900515HDFRRN09', usuario: 'fulana.prueba' }[c.cuenta], CLAVE = 'oficina2026 ejemplo';
  const llena = (v, d) => { for (const [n, x] of Object.entries(d)) A.formas[v].elements[n].value = x; };
  const envia = (v) => A.formas[v].querySelector('[type=submit]').click();
  const entra = (falla) => { S.falla = falla; A.ir('entrar', { foco: false }); llena('entrar', { [c.cuenta]: CUENTA, contrasena: CLAVE }); envia('entrar'); };
  const codigo = (falla, nueva) => { S.falla = falla; A.sinEspera(); A.ir('codigo', { cuenta: CUENTA, foco: false }); llena('codigo', { codigo: '482913', nueva, otra: nueva }); envia('codigo'); };
  const PASOS = {
    entrar: () => A.ir('entrar'), olvide: () => A.ir('olvide'), codigo: () => { A.sinEspera(); A.ir('codigo'); }, temporal: () => A.muestra('temporal'),
    vacio: () => { A.ir('entrar', { foco: false }); envia('entrar'); },
    mal: () => entra('mal'), muchos: () => entra('muchos'), 'sin-red': () => entra('sinRed'), ocupado: () => entra('ocupado'),
    sesion: () => { A.ir('entrar'); A.avisa('entrar', A.textos.sesion); },
    guardada: () => { A.ir('entrar', { cuenta: CUENTA }); A.avisa('entrar', A.textos.guardada, 'aviso-ok'); },
    pedido: () => { A.ir('olvide', { cuenta: CUENTA, foco: false }); envia('olvide'); },
    'codigo-mal': () => codigo('codigo', CLAVE), 'corta': () => codigo('', 'corta1')
  };
  const p = (clave, nombre, prueba) => ({ clave, nombre, persona: 'nadie', prueba });
  const k = (clave, etapa, nombre, pantalla, prueba, debe) => ({ clave, etapa, nombre, persona: 'nadie', pantalla, prueba, debe });
  const conf = {
    sistema: `ejemplo-acceso-${c.cuenta}`,
    personas: [{ clave: 'nadie', nombre: 'Sin sesión', papel: 'Público' }],
    pantallas: [p('entrar', 'Entrar', 'Entrar con cualquier dato ficticio.'), p('olvide', 'Olvidó su contraseña', c.correo ? 'Pedir el código.' : 'Leer a quién pedir la contraseña temporal.'),
      ...(c.correo ? [p('codigo', 'Tengo un código', 'Escribir 6 números y una contraseña nueva.')] : []), p('temporal', 'Cambiar la contraseña temporal', 'Crear una contraseña propia.')],
    casos: [
      k('vacio', 'Entrar', 'Sin llenar', 'entrar', 'Enviar vacío.', 'Dice qué falta y lleva a cada dato.'),
      k('mal', 'Entrar', 'Datos equivocados', 'entrar', 'Leer el aviso.', 'No dice cuál de los dos está mal.'),
      k('muchos', 'Entrar', 'Demasiados intentos', 'entrar', 'Leer el aviso.', 'Dice cuánto esperar.'),
      k('sin-red', 'Entrar', 'Sin conexión', 'entrar', 'Leer el aviso.', 'La cuenta escrita sigue ahí.'),
      k('ocupado', 'Entrar', 'El servidor no responde', 'entrar', 'Leer el aviso.', 'Dice qué hacer.'),
      k('sesion', 'Entrar', 'La sesión terminó', 'entrar', 'Leer el aviso.', 'Invita a entrar de nuevo.'),
      ...(c.correo ? [
        k('pedido', 'Contraseña', 'Código pedido', 'codigo', 'Ver el aviso y la espera.', 'No revela si la cuenta existe.'),
        k('codigo-mal', 'Contraseña', 'Código equivocado o vencido', 'codigo', 'Pedir otro.', 'El error está junto al código.'),
        k('corta', 'Contraseña', 'Contraseña que no cumple', 'codigo', 'Corregirla.', 'Dice qué le falta.'),
        k('guardada', 'Contraseña', 'Contraseña guardada', 'entrar', 'Entrar con la nueva.', 'La cuenta ya está escrita.')] : [])
    ],
    abrir({ pantalla, caso }) { PASOS[caso || pantalla](); }
  };
  const e = MenuPruebas.iniciar(conf);
  if (e) conf.abrir(e);
  document.addEventListener('acceso:pantalla', (x) => { const m = MenuPruebas.estado && MenuPruebas.estado(); if (m && m.pantalla !== x.detail.pantalla && !m.caso) MenuPruebas.estoyEn(x.detail.pantalla); });
})();
