import { test, expect } from '../fixtures';

test.describe('Comunidades autónomas', () => {
  // Datos del test, para que el afterEach sepa qué limpiar.
  let nombre = '';

  test.afterEach(async ({ page }) => {
    // Limpia lo creado, solo por la interfaz. Se parte de la página recién cargada para que no estorbe
    // ningún diálogo que se haya quedado abierto si el test ha fallado a medias.
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
    if (nombre) {
      // La tabla se rellena después del encabezado: se espera a que haya filas antes de mirar si existe la creada.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      // count() solo aquí: si el test llegó a borrar la fila (paso 7), o falló antes de guardarla, ya no existe
      // y no hay nada que limpiar (sin ruido ni fallo).
      const filaCreada = page.getByRole('row').filter({ hasText: nombre });
      if ((await filaCreada.count()) > 0) {
        await page.getByRole('button', { name: `Borrar ${nombre}` }).click();
        const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
        await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
        // Con un diálogo abierto la tabla queda oculta para getByRole (aria-hidden): hay que esperar a que se cierre
        // antes de comprobar que la fila ha desaparecido, o toHaveCount(0) pasaría sin haber borrado nada.
        await expect(confirmacion).toBeHidden();
        await expect(filaCreada).toHaveCount(0);
      }
    }
  });

  test('test-003-borrar', async ({ page }) => {
    nombre = `Para borrar ${Date.now()}`;
    let codigo = '';

    await test.step('Abrir la aplicación → se ve el encabezado, el botón «Nueva comunidad» y la tabla con «Código» y «Nombre»', async () => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Nueva comunidad' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Código' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Nombre' })).toBeVisible();
    });

    await test.step('Elegir un código libre de 20 a 99 → no hay ninguna fila con ese código ni con el nombre', async () => {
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
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });

    await test.step('Pulsar «Nueva comunidad», escribir código y nombre y pulsar «Guardar» → el diálogo se cierra y la tabla muestra la fila', async () => {
      await page.getByRole('button', { name: 'Nueva comunidad' }).click();
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await expect(dialogo).toBeVisible();
      await dialogo.getByRole('textbox', { name: 'Código' }).fill(codigo);
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(nombre);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      await expect(dialogo).toBeHidden();
      // La app guarda (POST) y vuelve a pedir la lista; la fila aparece sin recargar: se espera a que aparezca.
      // La app guarda el código y el nombre tal cual se escriben, sin transformarlos.
      // Las filas no tienen nombre accesible propio: se localizan por el texto del nombre.
      const fila = page.getByRole('row').filter({ hasText: nombre });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: nombre, exact: true })).toBeVisible();
    });

    await test.step('Pulsar «Borrar <nombre>» → se abre «Borrar comunidad autónoma» con la pregunta y «Cancelar» y «Aceptar»', async () => {
      await page.getByRole('button', { name: `Borrar ${nombre}` }).click();
      // Es un alertdialog (no un dialog), y pulsar el botón de la fila no abre además el detalle de la comunidad.
      const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
      await expect(confirmacion).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(confirmacion.getByText(`¿Quieres borrar «${nombre}»?`)).toBeVisible();
      await expect(confirmacion.getByRole('button', { name: 'Cancelar' })).toBeVisible();
      await expect(confirmacion.getByRole('button', { name: 'Aceptar' })).toBeVisible();
    });

    await test.step('Pulsar «Cancelar» → el diálogo se cierra y la tabla sigue mostrando la fila', async () => {
      const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
      await confirmacion.getByRole('button', { name: 'Cancelar' }).click();
      // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de mirar las filas.
      await expect(confirmacion).toBeHidden();
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(1);
    });

    await test.step('Recargar la página → la tabla sigue mostrando la fila con su código y su nombre', async () => {
      await page.reload();
      const fila = page.getByRole('row').filter({ hasText: nombre });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: nombre, exact: true })).toBeVisible();
    });

    await test.step('Pulsar «Borrar <nombre>» y «Aceptar» → el diálogo se cierra y la tabla ya no muestra la fila', async () => {
      await page.getByRole('button', { name: `Borrar ${nombre}` }).click();
      const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
      await expect(confirmacion).toBeVisible();
      await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
      await expect(confirmacion).toBeHidden();
      // La app borra (DELETE) y vuelve a pedir la lista; la fila desaparece sin recargar. Hay que esperar a que el
      // diálogo se cierre antes de contar filas (la tabla estaba aria-hidden), o toHaveCount(0) pasaría sin borrar nada.
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });

    await test.step('Recargar la página → la tabla no muestra ninguna fila con ese código ni con ese nombre', async () => {
      await page.reload();
      // Se espera a que la tabla se haya rellenado, o los toHaveCount(0) pasarían con la tabla aún vacía.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      await expect(page.getByRole('cell', { name: codigo, exact: true })).toHaveCount(0);
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });
  });
});
