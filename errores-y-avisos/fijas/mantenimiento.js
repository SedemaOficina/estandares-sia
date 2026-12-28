
/* A qué hora regresar: el periodo que se leyó en la última visita, si es de hoy y no ha terminado. */
(function () {
  document.querySelector('button').onclick = function () { location.reload(); };
  try {
    var p = String(localStorage.getItem('{{clave}}.mantenimiento') || '').match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})-(\d{2}:\d{2})$/);
    var ahora = new Date().toLocaleString('sv-SE', { timeZone: 'America/Mexico_City' });
    if (p && p[1] === ahora.slice(0, 10) && ahora.slice(11, 16) < p[3]) document.querySelector('[data-cuando]').textContent = 'hoy a las ' + p[3].replace(/^0/, '');
  } catch (e) { /* sin almacenamiento: «más tarde» */ }
})();
