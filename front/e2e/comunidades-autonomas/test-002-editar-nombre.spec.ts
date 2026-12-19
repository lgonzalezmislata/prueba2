import { test, expect } from '../fixtures';

test.describe('Comunidades autónomas', () => {
  // Datos del test, para que el afterEach sepa qué limpiar. Si el test falla antes de editar, la fila se llama
  // «Original ...»; si falla después, «Editada ...».
  let nombreOriginal = '';
  let nombreEditado = '';

  test.afterEach(async ({ page }) => {
    // Limpia lo creado, solo por la interfaz. Se parte de la página recién cargada para que no estorbe
    // ningún diálogo que se haya quedado abierto si el test ha fallado a medias.
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
    if (nombreOriginal) {
      // La tabla se rellena después del encabezado: se espera a que haya filas antes de mirar si existe la creada.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      for (const nombre of [nombreOriginal, nombreEditado]) {
        const fila = page.getByRole('row').filter({ hasText: nombre });
        // count() solo aquí: la fila puede no existir (el test falló antes de guardar, o ya se renombró).
        if ((await fila.count()) > 0) {
          await page.getByRole('button', { name: `Borrar ${nombre}` }).click();
          const confirmacion = page.getByRole('alertdialog', { name: 'Borrar comunidad autónoma' });
          await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
          // Con un diálogo abierto la tabla queda oculta para getByRole (aria-hidden): hay que esperar a que se cierre
          // antes de comprobar que la fila ha desaparecido, o toHaveCount(0) pasaría sin haber borrado nada.
          await expect(confirmacion).toBeHidden();
          await expect(fila).toHaveCount(0);
        }
      }
    }
  });

  test('test-002-editar-nombre', async ({ page }) => {
    const marca = Date.now();
    nombreOriginal = `Original ${marca}`;
    nombreEditado = `Editada ${marca}`;
    let codigo = '';

    await test.step('Abrir la aplicación → se ve el encabezado, el botón «Nueva comunidad» y la tabla con «Código» y «Nombre»', async () => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Nueva comunidad' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Código' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Nombre' })).toBeVisible();
    });

    await test.step('Elegir un código libre de 20 a 99 → no hay fila con ese código ni con los nombres del test', async () => {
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
      await expect(page.getByRole('row').filter({ hasText: nombreOriginal })).toHaveCount(0);
      await expect(page.getByRole('row').filter({ hasText: nombreEditado })).toHaveCount(0);
    });

    await test.step('Pulsar «Nueva comunidad», escribir código y nombre original y pulsar «Guardar» → el diálogo se cierra y la tabla muestra la fila', async () => {
      await page.getByRole('button', { name: 'Nueva comunidad' }).click();
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await expect(dialogo).toBeVisible();
      await dialogo.getByRole('textbox', { name: 'Código' }).fill(codigo);
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(nombreOriginal);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      await expect(dialogo).toBeHidden();
      // La app guarda (POST) y vuelve a pedir la lista; la fila aparece sin recargar: se espera a que aparezca.
      // La app guarda el código y el nombre tal cual se escriben, sin transformarlos.
      const fila = page.getByRole('row').filter({ hasText: nombreOriginal });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: nombreOriginal, exact: true })).toBeVisible();
    });

    await test.step('Pulsar la fila → se abre «Comunidad autónoma» con el código, el nombre original y «Cerrar» y «Editar»', async () => {
      // Las filas no tienen nombre accesible propio: se localizan por el texto del nombre. Pulsar la fila entera abre el detalle.
      await page.getByRole('row').filter({ hasText: nombreOriginal }).click();
      // exact: sin él, el nombre también encajaría con «Nueva comunidad autónoma».
      const detalle = page.getByRole('dialog', { name: 'Comunidad autónoma', exact: true });
      await expect(detalle).toBeVisible();
      await expect(detalle.getByRole('definition').filter({ hasText: new RegExp(`^${codigo}$`) })).toBeVisible();
      await expect(detalle.getByRole('definition').filter({ hasText: new RegExp(`^${nombreOriginal}$`) })).toBeVisible();
      // Hay dos botones «Cerrar» (el icono del encabezado y el del pie): se comprueba que están los dos.
      await expect(detalle.getByRole('button', { name: 'Cerrar' })).toHaveCount(2);
      await expect(detalle.getByRole('button', { name: 'Editar' })).toBeVisible();
    });

    await test.step('Pulsar «Editar» → modo edición con «Código» deshabilitado, «Nombre» con el original y «Cancelar» y «Guardar»', async () => {
      // El mismo diálogo (mismo título) pasa a ser un formulario.
      const dialogo = page.getByRole('dialog', { name: 'Comunidad autónoma', exact: true });
      await dialogo.getByRole('button', { name: 'Editar' }).click();
      await expect(dialogo.getByRole('textbox', { name: 'Código' })).toHaveValue(codigo);
      await expect(dialogo.getByRole('textbox', { name: 'Código' })).toBeDisabled();
      await expect(dialogo.getByRole('textbox', { name: 'Nombre' })).toHaveValue(nombreOriginal);
      await expect(dialogo.getByRole('textbox', { name: 'Nombre' })).toBeEnabled();
      await expect(dialogo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
      await expect(dialogo.getByRole('button', { name: 'Guardar' })).toBeVisible();
    });

    await test.step('Cambiar el «Nombre» y pulsar «Guardar» → el diálogo se cierra y la tabla muestra el nombre nuevo y no el original', async () => {
      const dialogo = page.getByRole('dialog', { name: 'Comunidad autónoma', exact: true });
      // fill reemplaza el texto que había.
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(nombreEditado);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      await expect(dialogo).toBeHidden();
      // La app guarda (PUT) y vuelve a pedir la lista; la fila cambia sin recargar: se espera a que aparezca.
      const fila = page.getByRole('row').filter({ hasText: nombreEditado });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: nombreEditado, exact: true })).toBeVisible();
      await expect(page.getByRole('row').filter({ hasText: nombreOriginal })).toHaveCount(0);
    });

    await test.step('Recargar la página → la tabla sigue con el nombre nuevo y sin el original', async () => {
      await page.reload();
      const fila = page.getByRole('row').filter({ hasText: nombreEditado });
      await expect(fila).toHaveCount(1);
      await expect(fila.getByRole('cell', { name: codigo, exact: true })).toBeVisible();
      await expect(fila.getByRole('cell', { name: nombreEditado, exact: true })).toBeVisible();
      await expect(page.getByRole('row').filter({ hasText: nombreOriginal })).toHaveCount(0);
    });

    await test.step('Pulsar la fila editada → se abre «Comunidad autónoma» con el código y el nombre nuevo', async () => {
      await page.getByRole('row').filter({ hasText: nombreEditado }).click();
      const detalle = page.getByRole('dialog', { name: 'Comunidad autónoma', exact: true });
      await expect(detalle).toBeVisible();
      await expect(detalle.getByRole('definition').filter({ hasText: new RegExp(`^${codigo}$`) })).toBeVisible();
      await expect(detalle.getByRole('definition').filter({ hasText: new RegExp(`^${nombreEditado}$`) })).toBeVisible();
    });
  });
});
