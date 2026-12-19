import { test, expect } from '../fixtures';

// Error provocado a propósito: al guardar la segunda comunidad con el código repetido el back responde 400 (la validación
// es del back) y la consola escribe «Failed to load resource: the server responded with a status of 400 ()». El fixture de
// errores solo mira los console.error y las respuestas 5xx, así que el 400 se declara por el console.error.
test.use({ erroresEsperados: [/400/] });

test.describe('Comunidades autónomas', () => {
  // Datos del test, para que el afterEach sepa qué limpiar.
  let primera = '';

  test.afterEach(async ({ page }) => {
    // Limpia lo creado («Primera»), solo por la interfaz. Se parte de la página recién cargada para que no estorbe
    // ningún diálogo que se haya quedado abierto si el test ha fallado a medias. «Segunda» nunca se crea.
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
    if (primera) {
      // La tabla se rellena después del encabezado: se espera a que haya filas antes de mirar si existe la creada.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      // count() solo aquí: la fila puede no existir si el test falló antes de guardar.
      const filaCreada = page.getByRole('row').filter({ hasText: primera });
      if ((await filaCreada.count()) > 0) {
        await page.getByRole('button', { name: `Borrar ${primera}` }).click();
        const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
        await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
        // Con un diálogo abierto la tabla queda oculta para getByRole (aria-hidden): hay que esperar a que se cierre
        // antes de comprobar que la fila ha desaparecido, o toHaveCount(0) pasaría sin haber borrado nada.
        await expect(confirmacion).toBeHidden();
        await expect(filaCreada).toHaveCount(0);
      }
    }
  });

  test('test-005-codigo-repetido', async ({ page }) => {
    const marca = Date.now();
    primera = `Primera ${marca}`;
    const segunda = `Segunda ${marca}`;
    let codigo = '';

    await test.step('Abrir la aplicación → se ve el encabezado, el botón «Nueva comunidad» y la tabla con «Código» y «Nombre»', async () => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Nueva comunidad' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Código' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Nombre' })).toBeVisible();
    });

    await test.step('Elegir un código libre de 20 a 99 → no hay ninguna fila con ese código ni con los nombres', async () => {
      // Un código fijo fallaría si otra ejecución se quedó a medias sin limpiar: se elige uno libre
      // mirando las celdas de la columna «Código». Las celdas tienen espacios alrededor: se recortan.
      const celdasCodigo = page.getByRole('cell', { name: /^\d{2}$/ });
      await expect(celdasCodigo.first()).toBeVisible();
      const usados = (await celdasCodigo.allTextContents()).map((texto) => texto.trim());
      for (let n = 20; n <= 99; n++) {
        if (!usados.includes(String(n))) {
          codigo = String(n);
          break;
        }
      }
      expect(codigo, 'hay algún código libre entre 20 y 99').not.toBe('');
      await expect(page.getByRole('cell', { name: codigo, exact: true })).toHaveCount(0);
      await expect(page.getByRole('row').filter({ hasText: primera })).toHaveCount(0);
      await expect(page.getByRole('row').filter({ hasText: segunda })).toHaveCount(0);
    });

    await test.step('Crear «Primera» con el código libre → el diálogo se cierra y la tabla muestra la fila', async () => {
      await page.getByRole('button', { name: 'Nueva comunidad' }).click();
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await expect(dialogo).toBeVisible();
      await dialogo.getByRole('textbox', { name: 'Código' }).fill(codigo);
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(primera);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      await expect(dialogo).toBeHidden();
      // La app guarda (POST) y vuelve a pedir la lista; la fila aparece sin recargar: se espera a que aparezca.
      // La app guarda el código y el nombre tal cual se escriben, sin transformarlos.
      const fila = page.getByRole('row').filter({ hasText: primera });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: primera, exact: true })).toBeVisible();
    });

    await test.step('Intentar crear «Segunda» con el mismo código → el diálogo sigue abierto con el mensaje de código repetido', async () => {
      await page.getByRole('button', { name: 'Nueva comunidad' }).click();
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await expect(dialogo).toBeVisible();
      await dialogo.getByRole('textbox', { name: 'Código' }).fill(codigo);
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(segunda);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      // La validación es del back (POST con 400), no del formulario: se espera a que aparezca el mensaje, sin recargar.
      await expect(
        dialogo.getByRole('alert').getByRole('listitem').filter({ hasText: `Ya existe una comunidad autónoma con el código '${codigo}'.` }),
      ).toBeVisible();
      await expect(dialogo).toBeVisible();
      // La app no cambia lo escrito.
      await expect(dialogo.getByRole('textbox', { name: 'Código' })).toHaveValue(codigo);
      await expect(dialogo.getByRole('textbox', { name: 'Nombre' })).toHaveValue(segunda);
    });

    await test.step('Pulsar «Cancelar» → el diálogo se cierra, no hay fila «Segunda» y «Primera» no ha cambiado', async () => {
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await dialogo.getByRole('button', { name: 'Cancelar' }).click();
      // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de contar filas,
      // o toHaveCount(0) pasaría sin haber comprobado nada.
      await expect(dialogo).toBeHidden();
      await expect(page.getByRole('row').filter({ hasText: segunda })).toHaveCount(0);
      const fila = page.getByRole('row').filter({ hasText: primera });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: primera, exact: true })).toBeVisible();
    });

    await test.step('Recargar la página → la fila «Primera» sigue igual y no hay fila «Segunda»', async () => {
      await page.reload();
      // Se espera a que la tabla se haya rellenado, o el toHaveCount(0) pasaría con la tabla aún vacía.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      const fila = page.getByRole('row').filter({ hasText: primera });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: primera, exact: true })).toBeVisible();
      await expect(page.getByRole('row').filter({ hasText: segunda })).toHaveCount(0);
    });
  });
});
