/* SOLO PRUEBAS: contesta como el servidor del SIA, sin mandar nada. No va en la entrega. */
(() => {
  const c = window.ACCESO_CONFIG, tu = c.trato === 'tu';
  const rechazo = (mensaje, campo) => Object.assign(new Error(mensaje), { errores: [campo ? { campo, mensaje } : { mensaje }] });
  const S = window.ServidorSimulado = { falla: '', esperaMs: 400, pedidos: [] };
  c.servidor = async (ruta, datos) => {
    S.pedidos.push({ ruta, datos });
    await new Promise((ya) => setTimeout(ya, S.esperaMs));
    const f = S.falla, T = Acceso.TEXTOS[c.trato]; S.falla = '';
    if (f === 'mal') throw rechazo(tu ? 'Los datos no coinciden con una cuenta. Revisa lo que escribiste. Después de varios intentos, espera unos minutos.' : 'Los datos no coinciden con una cuenta. Revise lo que escribió. Después de varios intentos, espere unos minutos.');
    if (f === 'codigo') throw rechazo(tu ? 'El código no es correcto, ya venció o ya se usó. Revísalo o pide otro.' : 'El código no es correcto, ya venció o ya se usó. Revíselo o pida otro.', 'codigo');
    if (T[f]) throw rechazo(T[f]);
    return f === 'temporal' ? { temporal: true } : {};
  };
})();
