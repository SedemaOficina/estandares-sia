#!/usr/bin/env node
/* Recorre todo lo que ofrece el menú de pruebas de un sistema, en computadora y en teléfono.
   Falla si una parada no abre, da un error, queda vacía o se sale de la pantalla a lo ancho.
   Uso: node menu-de-pruebas/pruebas/recorrer.mjs <dirección o archivo.html>   (necesita Playwright y Chromium) */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

/* Hay algo escrito en la página o en alguno de sus marcos. Les da hasta 3 segundos para cargar. */
async function conTexto(pagina) {
  for (let i = 0; i < 20; i++) {
    for (const marco of pagina.frames()) if (await marco.evaluate(() => Boolean(document.body && document.body.innerText.trim())).catch(() => false)) return true;
    await pagina.waitForTimeout(150);
  }
  return false;
}

export async function recorre(direccion, navegador) {
  const problemas = []; let vistas = 0;
  for (const [equipo, width, height] of [['computadora', 1280, 800], ['teléfono', 375, 740]]) {
    const pagina = await navegador.newPage({ viewport: { width, height } });
    let aqui = 'al abrir';
    const anota = (x) => problemas.push(`${equipo} · ${aqui}: ${x}`);
    pagina.on('pageerror', (e) => anota(e.message));
    pagina.on('console', (m) => { if (m.type() === 'error') anota(m.text().split('\n').slice(0, 6).join(' ')); });
    await pagina.goto(direccion);
    const recorridos = await pagina.evaluate(() => (window.MenuPruebas ? MenuPruebas.recorridos() : []));
    if (!recorridos.length) anota('no hay menú de pruebas en esta página');
    for (const [i, r] of recorridos.entries()) {
      for (const [j, p] of r.paradas.entries()) {
        aqui = `${r.nombre}, ${j + 1} de ${r.paradas.length} (${p.nombre})`;
        if (j) await pagina.locator('[data-accion=siguiente]').click();
        else if (recorridos.length > 1) {
          await pagina.locator('[data-accion=menu]').click();
          await pagina.locator('dialog').getByRole('button', { name: /^Elegir qué recorrer/ }).click();
          await pagina.locator('dialog .lista .opcion').nth(i).click();
        }
        await pagina.waitForLoadState(); await pagina.waitForTimeout(150);
        const texto = await conTexto(pagina);
        const ve = await pagina.evaluate(() => {
          const nota = document.querySelector('[data-menu-de-pruebas-nota]').shadowRoot;
          return { ...MenuPruebas.estado(), sobra: document.documentElement.scrollWidth - innerWidth, fallo: nota.querySelector('.nota').textContent.includes('no se pudo abrir') };
        });
        vistas++;
        if (ve.fallo) anota('no se pudo abrir');
        if (ve.pantalla !== p.pantalla || ve.persona !== p.persona) anota(`abrió «${ve.pantalla}» como «${ve.persona}»; debía ser «${p.pantalla}» como «${p.persona}»`);
        if (!texto) anota('la pantalla quedó vacía');
        if (ve.sobra > 0) anota(`se sale ${ve.sobra} px a lo ancho`);
      }
    }
    await pagina.close();
  }
  return { problemas, vistas };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const que = process.argv[2];
  if (!que) { console.error('Falta la dirección o el archivo.'); process.exit(2); }
  const navegador = await chromium.launch();
  const { problemas, vistas } = await recorre(existsSync(que) ? pathToFileURL(resolve(que)).href : que, navegador);
  await navegador.close();
  problemas.forEach((x) => console.log(`✗ ${x}`));
  console.log(`${problemas.length ? 'FALLA' : 'CORRECTO'} · ${vistas} paradas vistas, ${problemas.length} problema(s)`);
  process.exit(problemas.length ? 1 : 0);
}
