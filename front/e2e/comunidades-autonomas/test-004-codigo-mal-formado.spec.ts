import { test, expect } from '../fixtures';

// Error provocado a propósito: al guardar con el código «1» el back responde 400 (la validación es del back) y la
// consola escribe «Failed to load resource: the server responded with a status of 400 ()». El fixture de errores solo
// mira los console.error y las respuestas 5xx, así que el 400 se declara por el console.error.
test.use({ erroresEsperados: [/400/] });

test.describe('Comunidades autónomas', () => {
  // El test no crea nada (la comunidad se rechaza), así que no hay nada que limpiar en un afterEach.
  test('test-004-codigo-mal-formado', async ({ page }) => {
    const nombre = `Rechazada ${Date.now()}`;

    await test.step('Abrir la aplicación → se ve el encabezado, el botón «Nueva comunidad» y la tabla con «Código» y «Nombre», sin la fila rechazada', async () => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Comunidades autónomas' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Nueva comunidad' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Código' })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Nombre' })).toBeVisible();
      // La tabla se rellena después del encabezado: se espera a que haya filas antes de comprobar que no existe la fila.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });

    await test.step('Pulsar «Nueva comunidad» → se abre «Nueva comunidad autónoma» con los campos vacíos y «Cancelar» y «Guardar»', async () => {
      await page.getByRole('button', { name: 'Nueva comunidad' }).click();
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await expect(dialogo).toBeVisible();
      await expect(dialogo.getByRole('textbox', { name: 'Código' })).toHaveValue('');
      await expect(dialogo.getByRole('textbox', { name: 'Nombre' })).toHaveValue('');
      await expect(dialogo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
      await expect(dialogo.getByRole('button', { name: 'Guardar' })).toBeVisible();
    });

    await test.step('Escribir «1» y el nombre y pulsar «Guardar» → el diálogo sigue abierto con el mensaje de error del código', async () => {
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await dialogo.getByRole('textbox', { name: 'Código' }).fill('1');
      await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(nombre);
      await dialogo.getByRole('button', { name: 'Guardar' }).click();
      // La validación es del back (POST con 400), no del formulario: se espera a que aparezca el mensaje, sin recargar.
      await expect(dialogo.getByRole('alert').getByRole('listitem').filter({ hasText: 'El código debe tener exactamente 2 dígitos.' })).toBeVisible();
      await expect(dialogo).toBeVisible();
      // La app no cambia lo escrito.
      await expect(dialogo.getByRole('textbox', { name: 'Código' })).toHaveValue('1');
      await expect(dialogo.getByRole('textbox', { name: 'Nombre' })).toHaveValue(nombre);
    });

    await test.step('Pulsar «Cancelar» → el diálogo se cierra y la tabla no muestra la fila rechazada', async () => {
      const dialogo = page.getByRole('dialog', { name: 'Nueva comunidad autónoma' });
      await dialogo.getByRole('button', { name: 'Cancelar' }).click();
      // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de contar filas,
      // o toHaveCount(0) pasaría sin haber comprobado nada.
      await expect(dialogo).toBeHidden();
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });

    await test.step('Recargar la página → la tabla sigue sin mostrar la fila rechazada', async () => {
      await page.reload();
      // Se espera a que la tabla se haya rellenado, o el toHaveCount(0) pasaría con la tabla aún vacía.
      await expect(page.getByRole('cell', { name: /^\d{2}$/ }).first()).toBeVisible();
      await expect(page.getByRole('row').filter({ hasText: nombre })).toHaveCount(0);
    });
  });
});
