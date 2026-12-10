import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { DialogoConfirmarService } from './dialogo-confirmar-service';

describe('DialogoConfirmarService', () => {
  let servicio: DialogoConfirmarService;
  let dialog: MatDialog;

  beforeEach(() => {
    servicio = TestBed.inject(DialogoConfirmarService);
    dialog = TestBed.inject(MatDialog);
  });

  afterEach(() => dialog.closeAll());

  async function abrir(): Promise<{ respuesta: Promise<boolean> }> {
    const respuesta = servicio.open({ titulo: 'Borrar comunidad' }, 'No se podrá recuperar.');
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
    // Dentro de un objeto: devolver la promesa directamente haría que `await abrir()` esperase al cierre
    return { respuesta };
  }

  const boton = (texto: string) =>
    Array.from(document.body.querySelectorAll('mlt-dialogo button')).find(
      (b) => b.textContent?.trim() === texto,
    ) as HTMLElement;

  async function esperarCierre(): Promise<void> {
    // La animación de salida de Material termina en un par de ticks en jsdom
    await vi.waitFor(() => expect(dialog.openDialogs.length).toBe(0), { timeout: 2000 });
  }

  it('muestra el título y el texto en un diálogo de alerta', async () => {
    await abrir();

    expect(document.body.querySelector('mlt-dialogo h2')?.textContent?.trim()).toBe('Borrar comunidad');
    expect(document.body.querySelector('mlt-dialogo p')?.textContent?.trim()).toBe('No se podrá recuperar.');
    expect(document.body.querySelector('[role="alertdialog"]')).toBeTruthy();
  });

  it('Aceptar devuelve true', async () => {
    const { respuesta } = await abrir();

    boton('Aceptar').click();

    await expect(respuesta).resolves.toBe(true);
    await esperarCierre();
  });

  it('Cancelar devuelve false', async () => {
    const { respuesta } = await abrir();

    boton('Cancelar').click();

    await expect(respuesta).resolves.toBe(false);
  });

  it('la × devuelve false', async () => {
    const { respuesta } = await abrir();

    (document.body.querySelector('button[aria-label="Cerrar"]') as HTMLElement).click();

    await expect(respuesta).resolves.toBe(false);
  });

  it('Escape devuelve false', async () => {
    const { respuesta } = await abrir();

    const contenedor = document.body.querySelector('mat-dialog-container') as HTMLElement;
    contenedor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));

    await expect(respuesta).resolves.toBe(false);
  });
});
