import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComunidadAutonoma } from '../../../../api/comunidad-autonoma/comunidad-autonoma.model';
import { DialogoConfirmarService } from '../../../../shared/ui/dialogos/dialogo-confirmar/dialogo-confirmar-service';
import { DialogoComunidadAutonomaService } from '../../dialogos/dialogo-comunidad-autonoma/dialogo-comunidad-autonoma-service';
import { ComunidadAutonomaListado } from './comunidad-autonoma-listado';

const URL = 'http://localhost:8080/comunidades-autonomas';

const COMUNIDADES: ComunidadAutonoma[] = [
  { codigo: '10', nombre: 'Comunitat Valenciana' },
  { codigo: '01', nombre: 'Andalucía' },
];

describe('ComunidadAutonomaListado', () => {
  let http: HttpTestingController;
  let dialogoComunidad: { open: ReturnType<typeof vi.fn> };
  let dialogoConfirmar: { open: ReturnType<typeof vi.fn> };
  let fixture: ComponentFixture<ComunidadAutonomaListado>;
  let elemento: HTMLElement;

  beforeEach(() => {
    dialogoComunidad = { open: vi.fn().mockResolvedValue(null) };
    dialogoConfirmar = { open: vi.fn().mockResolvedValue(true) };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: DialogoComunidadAutonomaService, useValue: dialogoComunidad },
        { provide: DialogoConfirmarService, useValue: dialogoConfirmar },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // Crea la página y sirve el GET del listado
  async function crear(lista: ComunidadAutonoma[] = COMUNIDADES): Promise<void> {
    fixture = TestBed.createComponent(ComunidadAutonomaListado);
    elemento = fixture.nativeElement as HTMLElement;
    await servirListado(lista);
  }

  // Espera (sin dormir) a que la página haya hecho la petición, la responde y deja pintada la respuesta
  async function servirListado(lista: ComunidadAutonoma[]): Promise<void> {
    (await peticion(URL)).flush(lista);
    await TestBed.inject(ApplicationRef).whenStable();
    await fixture.whenStable();
  }

  // Una petición pendiente aparece cuando termina lo asíncrono de la página: se reintenta hasta que sale
  function peticion(url: string): Promise<TestRequest> {
    return vi.waitFor(() => {
      TestBed.tick();
      return http.expectOne(url);
    });
  }

  // Deja correr lo pendiente de la página para comprobar que NO ha hecho algo
  async function dejarCorrer(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }

  const filas = () => Array.from(elemento.querySelectorAll<HTMLElement>('tr.c-tabla__fila'));
  const botonNuevo = () =>
    Array.from(elemento.querySelectorAll<HTMLElement>('button')).find((b) => b.textContent?.trim() === 'Nueva comunidad')!;
  const botonBorrar = (indice: number) => filas()[indice].querySelector<HTMLElement>('button[aria-label^="Borrar"]')!;

  it('pinta una fila por comunidad con su código y su nombre', async () => {
    await crear();

    expect(filas().length).toBe(2);
    expect(filas()[0].textContent).toContain('10');
    expect(filas()[0].textContent).toContain('Comunitat Valenciana');
    expect(filas()[1].textContent).toContain('01');
    expect(filas()[1].textContent).toContain('Andalucía');
  });

  it('enseña los mensajes del back si falla la carga del listado', async () => {
    fixture = TestBed.createComponent(ComunidadAutonomaListado);
    elemento = fixture.nativeElement as HTMLElement;
    TestBed.tick();
    http.expectOne(URL).flush({ mensajes: ['No hay acceso al listado'] }, { status: 500, statusText: 'Error' });
    await TestBed.inject(ApplicationRef).whenStable();
    await fixture.whenStable();

    expect(filas().length).toBe(0);
    expect(elemento.textContent).toContain('No hay acceso al listado');
  });

  it('pulsar una fila abre el detalle con esa comunidad y no recarga si no se guarda nada', async () => {
    await crear();

    filas()[1].click();
    await vi.waitFor(() => expect(dialogoComunidad.open).toHaveBeenCalledTimes(1));
    await dejarCorrer();

    expect(dialogoComunidad.open).toHaveBeenCalledWith(expect.anything(), 'detalle', COMUNIDADES[1]);
    http.expectNone(URL);
  });

  it('recarga el listado si el detalle devuelve una comunidad guardada', async () => {
    await crear();
    dialogoComunidad.open.mockResolvedValue({ codigo: '01', nombre: 'Andalucía (nuevo)' });

    filas()[1].click();

    await servirListado([{ codigo: '01', nombre: 'Andalucía (nuevo)' }]);
    expect(filas().length).toBe(1);
    expect(filas()[0].textContent).toContain('Andalucía (nuevo)');
  });

  it('«Nueva comunidad» abre el diálogo en modo crear', async () => {
    await crear();

    botonNuevo().click();
    await vi.waitFor(() => expect(dialogoComunidad.open).toHaveBeenCalledTimes(1));
    await dejarCorrer();

    const argumentos = dialogoComunidad.open.mock.calls[0];
    expect(argumentos[1]).toBe('crear');
    expect(argumentos[2]).toBeUndefined();
    http.expectNone(URL);
  });

  it('recarga el listado tras crear una comunidad', async () => {
    await crear();
    dialogoComunidad.open.mockResolvedValue({ codigo: '99', nombre: 'Nueva' });

    botonNuevo().click();

    await servirListado([...COMUNIDADES, { codigo: '99', nombre: 'Nueva' }]);
    expect(filas().length).toBe(3);
  });

  describe('borrar', () => {
    it('tras aceptar la confirmación llama al DELETE y recarga el listado', async () => {
      await crear();

      botonBorrar(1).click();

      const borrado = await peticion(`${URL}/01`);
      expect(borrado.request.method).toBe('DELETE');
      expect(dialogoConfirmar.open).toHaveBeenCalledTimes(1);
      expect(dialogoConfirmar.open.mock.calls[0][1]).toContain('Andalucía');
      borrado.flush(null);

      await servirListado([COMUNIDADES[0]]);
      expect(filas().length).toBe(1);
      expect(filas()[0].textContent).toContain('Comunitat Valenciana');
    });

    it('pulsar el botón de borrar no abre el detalle de la fila', async () => {
      await crear();

      botonBorrar(0).click();
      (await peticion(`${URL}/10`)).flush(null);
      await servirListado(COMUNIDADES);

      expect(dialogoComunidad.open).not.toHaveBeenCalled();
    });

    it('si se cancela la confirmación no llama al DELETE ni recarga', async () => {
      await crear();
      dialogoConfirmar.open.mockResolvedValue(false);

      botonBorrar(0).click();
      await vi.waitFor(() => expect(dialogoConfirmar.open).toHaveBeenCalledTimes(1));
      await dejarCorrer();

      http.expectNone(`${URL}/10`);
      http.expectNone(URL);
      expect(filas().length).toBe(2);
    });

    it('si el DELETE falla enseña los mensajes del back y recarga el listado', async () => {
      await crear();

      botonBorrar(0).click();
      (await peticion(`${URL}/10`)).flush(
        { mensajes: ['La comunidad tiene datos asociados'] },
        { status: 409, statusText: 'Conflict' },
      );
      await servirListado(COMUNIDADES);

      expect(elemento.querySelector('[role="alert"]')?.textContent).toContain('La comunidad tiene datos asociados');
      expect(filas().length).toBe(2);
    });

    it('quita los mensajes de un fallo anterior al borrar de nuevo', async () => {
      await crear();

      botonBorrar(0).click();
      (await peticion(`${URL}/10`)).flush({ mensajes: ['Error previo'] }, { status: 409, statusText: 'Conflict' });
      await servirListado(COMUNIDADES);
      expect(elemento.textContent).toContain('Error previo');

      botonBorrar(1).click();
      (await peticion(`${URL}/01`)).flush(null);
      await servirListado([COMUNIDADES[0]]);

      expect(elemento.textContent).not.toContain('Error previo');
    });
  });
});
