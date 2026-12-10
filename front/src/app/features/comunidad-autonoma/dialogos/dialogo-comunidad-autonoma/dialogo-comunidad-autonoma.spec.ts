import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Observable, of, throwError } from 'rxjs';

import { ComunidadAutonoma } from '../../../../api/comunidad-autonoma/comunidad-autonoma.model';
import { ComunidadAutonomaApi } from '../../../../api/comunidad-autonoma/comunidad-autonoma-api';
import { DialogoComunidadAutonomaService, ModoDialogoComunidadAutonoma } from './dialogo-comunidad-autonoma-service';

const VALENCIANA: ComunidadAutonoma = { codigo: '10', nombre: 'Comunitat Valenciana' };

describe('DialogoComunidadAutonoma', () => {
  let servicio: DialogoComunidadAutonomaService;
  let dialog: MatDialog;
  let api: {
    create: ReturnType<typeof vi.fn<(comunidad: ComunidadAutonoma) => Observable<ComunidadAutonoma>>>;
    update: ReturnType<typeof vi.fn<(codigo: string, nombre: string) => Observable<ComunidadAutonoma>>>;
  };

  beforeEach(() => {
    api = {
      create: vi.fn((comunidad: ComunidadAutonoma) => of(comunidad)),
      update: vi.fn((codigo: string, nombre: string) => of({ codigo, nombre })),
    };
    TestBed.configureTestingModule({ providers: [{ provide: ComunidadAutonomaApi, useValue: api }] });
    servicio = TestBed.inject(DialogoComunidadAutonomaService);
    dialog = TestBed.inject(MatDialog);
  });

  afterEach(() => dialog.closeAll());

  async function abrir(modo: ModoDialogoComunidadAutonoma, comunidad?: ComunidadAutonoma) {
    const respuesta = servicio.open({ titulo: 'Comunidad autónoma' }, modo, comunidad);
    await pintar(() => expect(document.body.querySelector('mlt-dialogo')).toBeTruthy());
    // Dentro de un objeto: devolver la promesa directamente haría que `await abrir()` esperase al cierre
    return { respuesta };
  }

  // Espera, sin dormir, a que el diálogo pinte lo que se comprueba
  async function pintar(comprobacion: () => void): Promise<void> {
    await vi.waitFor(
      () => {
        TestBed.tick();
        comprobacion();
      },
      { timeout: 2000 },
    );
  }

  const boton = (texto: string) =>
    Array.from(document.body.querySelectorAll('mlt-dialogo button')).find(
      (b) => b.textContent?.trim() === texto,
    ) as HTMLButtonElement | undefined;
  const entrada = (etiqueta: string) =>
    Array.from(document.body.querySelectorAll('mlt-campo-edicion')).find((c) =>
      c.querySelector('mat-label')?.textContent?.trim() === etiqueta,
    )?.querySelector('input') as HTMLInputElement;
  const escribir = (etiqueta: string, valor: string) => {
    const input = entrada(etiqueta);
    input.value = valor;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const hayFormulario = () =>
    document.body.querySelector('mlt-dialogo form') !== null ||
    document.body.querySelector('mlt-dialogo mlt-campo-edicion') !== null;
  const mensajes = () => document.body.querySelector('mlt-dialogo mlt-mensajes')?.textContent ?? '';

  async function esperarCierre(): Promise<void> {
    await vi.waitFor(() => expect(dialog.openDialogs.length).toBe(0), { timeout: 2000 });
  }

  describe('modo detalle', () => {
    it('enseña el código y el nombre en lectura, sin formulario', async () => {
      await abrir('detalle', VALENCIANA);

      expect(document.body.querySelector('mlt-dialogo h2')?.textContent?.trim()).toBe('Comunidad autónoma');
      const lecturas = document.body.querySelectorAll('mlt-dialogo mlt-campo-lectura');
      expect(lecturas.length).toBe(2);
      expect(lecturas[0].textContent).toContain('10');
      expect(lecturas[1].textContent).toContain('Comunitat Valenciana');
      expect(hayFormulario()).toBe(false);
      expect(boton('Editar')).toBeTruthy();
    });

    it('«Editar» cambia a edición con el formulario relleno y el código fijo', async () => {
      await abrir('detalle', VALENCIANA);

      boton('Editar')!.click();
      await pintar(() => expect(document.body.querySelector('mlt-dialogo form')).toBeTruthy());

      expect(document.body.querySelector('mlt-dialogo mlt-campo-lectura')).toBeNull();
      expect(entrada('Código').disabled).toBe(true);
      expect(entrada('Código').value).toBe('10');
      expect(entrada('Nombre').value).toBe('Comunitat Valenciana');
    });

    it('guardar tras «Editar» llama a update y devuelve lo guardado', async () => {
      const { respuesta } = await abrir('detalle', VALENCIANA);
      boton('Editar')!.click();
      await pintar(() => expect(entrada('Nombre')).toBeTruthy());

      escribir('Nombre', 'València');
      boton('Guardar')!.click();

      await expect(respuesta).resolves.toEqual({ codigo: '10', nombre: 'València' });
      expect(api.update).toHaveBeenCalledWith('10', 'València');
      expect(api.create).not.toHaveBeenCalled();
      await esperarCierre();
    });

    it('«Cancelar» en la edición vuelve a lectura sin cerrar ni guardar', async () => {
      await abrir('detalle', VALENCIANA);
      boton('Editar')!.click();
      await pintar(() => expect(entrada('Nombre')).toBeTruthy());
      escribir('Nombre', 'Otro nombre');

      boton('Cancelar')!.click();
      await pintar(() => expect(boton('Editar')).toBeTruthy());

      expect(hayFormulario()).toBe(false);
      expect(dialog.openDialogs.length).toBe(1);
      expect(api.update).not.toHaveBeenCalled();
      expect(document.body.querySelector('mlt-dialogo mlt-campo-lectura:last-of-type')?.textContent).toContain(
        'Comunitat Valenciana',
      );
    });

    it('«Cerrar» devuelve null', async () => {
      const { respuesta } = await abrir('detalle', VALENCIANA);

      boton('Cerrar')!.click();

      await expect(respuesta).resolves.toBeNull();
      await esperarCierre();
    });
  });

  describe('modo crear', () => {
    it('enseña el formulario vacío con el código editable', async () => {
      await abrir('crear');

      expect(document.body.querySelector('mlt-dialogo form')).toBeTruthy();
      expect(document.body.querySelector('mlt-dialogo mlt-campo-lectura')).toBeNull();
      expect(entrada('Código').disabled).toBe(false);
      expect(entrada('Código').value).toBe('');
      expect(entrada('Nombre').value).toBe('');
    });

    it('envía código y nombre con create y se cierra devolviendo lo creado', async () => {
      const { respuesta } = await abrir('crear');

      escribir('Código', '20');
      escribir('Nombre', 'Extremadura');
      boton('Guardar')!.click();

      await expect(respuesta).resolves.toEqual({ codigo: '20', nombre: 'Extremadura' });
      expect(api.create).toHaveBeenCalledTimes(1);
      expect(api.create).toHaveBeenCalledWith({ codigo: '20', nombre: 'Extremadura' });
      expect(api.update).not.toHaveBeenCalled();
      await esperarCierre();
    });

    it('no llama al back si faltan datos y deja el diálogo abierto', async () => {
      await abrir('crear');

      escribir('Código', '20');
      boton('Guardar')!.click();
      await pintar(() => expect(document.body.querySelector('mat-error')).toBeTruthy());

      expect(api.create).not.toHaveBeenCalled();
      expect(dialog.openDialogs.length).toBe(1);
    });

    it('un error del back no cierra el diálogo y enseña sus mensajes', async () => {
      api.create.mockReturnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: { mensajes: ['El código ya existe', 'El nombre es demasiado largo'] },
            }),
        ),
      );
      await abrir('crear');

      escribir('Código', '10');
      escribir('Nombre', 'Repetida');
      boton('Guardar')!.click();
      await pintar(() => expect(mensajes()).toContain('El código ya existe'));

      expect(mensajes()).toContain('El nombre es demasiado largo');
      expect(dialog.openDialogs.length).toBe(1);
      expect(boton('Guardar')!.disabled).toBe(false);
    });

    it('tras un error se puede reintentar y al guardar bien se cierra', async () => {
      api.create.mockReturnValueOnce(
        throwError(() => new HttpErrorResponse({ status: 400, error: { mensajes: ['Código mal formado'] } })),
      );
      const { respuesta } = await abrir('crear');
      escribir('Código', 'xx');
      escribir('Nombre', 'Prueba');
      boton('Guardar')!.click();
      await pintar(() => expect(mensajes()).toContain('Código mal formado'));

      escribir('Código', '21');
      boton('Guardar')!.click();

      await expect(respuesta).resolves.toEqual({ codigo: '21', nombre: 'Prueba' });
      expect(api.create).toHaveBeenCalledTimes(2);
    });

    it('«Cancelar» devuelve null sin llamar al back', async () => {
      const { respuesta } = await abrir('crear');

      boton('Cancelar')!.click();

      await expect(respuesta).resolves.toBeNull();
      expect(api.create).not.toHaveBeenCalled();
      await esperarCierre();
    });
  });

  describe('modo editar', () => {
    it('el código llega fijo (deshabilitado y con su valor) y el nombre editable', async () => {
      await abrir('editar', VALENCIANA);

      expect(document.body.querySelector('mlt-dialogo mlt-campo-lectura')).toBeNull();
      expect(entrada('Código').disabled).toBe(true);
      expect(entrada('Código').value).toBe('10');
      expect(entrada('Nombre').disabled).toBe(false);
      expect(entrada('Nombre').value).toBe('Comunitat Valenciana');
    });

    it('guardar llama a update(codigo, nombre) y devuelve lo guardado', async () => {
      const { respuesta } = await abrir('editar', VALENCIANA);

      escribir('Nombre', 'València');
      boton('Guardar')!.click();

      await expect(respuesta).resolves.toEqual({ codigo: '10', nombre: 'València' });
      expect(api.update).toHaveBeenCalledTimes(1);
      expect(api.update).toHaveBeenCalledWith('10', 'València');
      expect(api.create).not.toHaveBeenCalled();
      await esperarCierre();
    });

    it('un error del back no cierra el diálogo y enseña sus mensajes', async () => {
      api.update.mockReturnValue(
        throwError(() => new HttpErrorResponse({ status: 404, error: { mensajes: ['La comunidad ya no existe'] } })),
      );
      await abrir('editar', VALENCIANA);

      boton('Guardar')!.click();
      await pintar(() => expect(mensajes()).toContain('La comunidad ya no existe'));

      expect(dialog.openDialogs.length).toBe(1);
    });

    it('«Cancelar» devuelve null', async () => {
      const { respuesta } = await abrir('editar', VALENCIANA);

      boton('Cancelar')!.click();

      await expect(respuesta).resolves.toBeNull();
      expect(api.update).not.toHaveBeenCalled();
    });
  });

  describe('cierre sin guardar', () => {
    it('la × devuelve null', async () => {
      const { respuesta } = await abrir('detalle', VALENCIANA);

      (document.body.querySelector('button[aria-label="Cerrar"]') as HTMLElement).click();

      await expect(respuesta).resolves.toBeNull();
    });

    it('Escape devuelve null', async () => {
      const { respuesta } = await abrir('crear');

      const contenedor = document.body.querySelector('mat-dialog-container') as HTMLElement;
      contenedor.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }),
      );

      await expect(respuesta).resolves.toBeNull();
      expect(api.create).not.toHaveBeenCalled();
    });
  });
});
