/* SOLO PRUEBAS: lleva la sesión como la llevaría el servidor del SIA. La contraseña de la prueba es «ejemplo». No va en la entrega. */
(() => {
  const c = window.ACCESO_CONFIG, HORA = 3600, no = (respuesta, mensaje) => Object.assign(new Error('simulada'), { respuesta, mensaje });
  const S = window.SesionSimulada = { cuenta: { correo: 'fulana@ejemplo.local', curp: 'PEGJ900515HDFRRN09', usuario: 'fulana.prueba' }[c.cuenta], hasta: Date.now() + HORA * 1000, maximo: false, pedidos: [] };
  const estado = () => ({ cuenta: S.cuenta, quedaSegundos: (S.hasta - Date.now()) / 1000, maximo: S.maximo });
  c.servidor = async (ruta, datos, { metodo = 'POST' } = {}) => {
    S.pedidos.push(`${metodo} ${ruta}`); await new Promise((ya) => setTimeout(ya, 100));
    if (ruta === 'salir') { S.hasta = 0; return {}; }
    if (ruta === 'entrar') { if (datos.contrasena !== 'ejemplo') throw no(401); S.hasta = Date.now() + HORA * 1000; S.maximo = false; return {}; }
    if (S.hasta <= Date.now()) throw no(401);
    if (metodo === 'POST' && !S.maximo) S.hasta = Date.now() + HORA * 1000;
    return estado();
  };
})();
