import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ComunidadAutonomaApi } from './comunidad-autonoma-api';
import { ComunidadAutonoma } from './comunidad-autonoma.model';

const URL = 'http://localhost:8080/comunidades-autonomas';

describe('ComunidadAutonomaApi', () => {
  let api: ComunidadAutonomaApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ComunidadAutonomaApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('getComunidadesAutonomas', () => {
    it('pide la lista y guarda la respuesta', async () => {
      const lista: ComunidadAutonoma[] = [
        { codigo: '10', nombre: 'Comunitat Valenciana' },
        { codigo: '01', nombre: 'Andalucía' },
      ];
      const recurso = TestBed.runInInjectionContext(() => api.getComunidadesAutonomas());
      TestBed.tick();

      const peticion = http.expectOne(URL);
      expect(peticion.request.method).toBe('GET');
      peticion.flush(lista);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(recurso.value()).toEqual(lista);
    });
  });

  describe('getComunidadAutonoma', () => {
    it('pide la comunidad del código y se actualiza al cambiar el código', async () => {
      const id = signal('10');
      const recurso = TestBed.runInInjectionContext(() => api.getComunidadAutonoma(id));
      TestBed.tick();

      const primera = http.expectOne(`${URL}/10`);
      expect(primera.request.method).toBe('GET');
      primera.flush({ codigo: '10', nombre: 'Comunitat Valenciana' });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(recurso.value()).toEqual({ codigo: '10', nombre: 'Comunitat Valenciana' });

      id.set('01');
      TestBed.tick();
      const segunda = http.expectOne(`${URL}/01`);
      expect(segunda.request.method).toBe('GET');
      segunda.flush({ codigo: '01', nombre: 'Andalucía' });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(recurso.value()).toEqual({ codigo: '01', nombre: 'Andalucía' });
    });
  });

  describe('create', () => {
    it('hace POST a la lista con la comunidad en el cuerpo', () => {
      const comunidad: ComunidadAutonoma = { codigo: '10', nombre: 'Comunitat Valenciana' };
      let resultado: ComunidadAutonoma | undefined;
      api.create(comunidad).subscribe((c) => (resultado = c));

      const peticion = http.expectOne(URL);
      expect(peticion.request.method).toBe('POST');
      expect(peticion.request.body).toEqual(comunidad);
      peticion.flush(comunidad);

      expect(resultado).toEqual(comunidad);
    });
  });

  describe('update', () => {
    it('hace PUT al código con codigo y nombre en el cuerpo', () => {
      let resultado: ComunidadAutonoma | undefined;
      api.update('10', 'Valencia').subscribe((c) => (resultado = c));

      const peticion = http.expectOne(`${URL}/10`);
      expect(peticion.request.method).toBe('PUT');
      expect(peticion.request.body).toEqual({ codigo: '10', nombre: 'Valencia' });
      peticion.flush({ codigo: '10', nombre: 'Valencia' });

      expect(resultado).toEqual({ codigo: '10', nombre: 'Valencia' });
    });
  });

  describe('delete', () => {
    it('hace DELETE al código y completa', () => {
      let completado = false;
      api.delete('10').subscribe({ complete: () => (completado = true) });

      const peticion = http.expectOne(`${URL}/10`);
      expect(peticion.request.method).toBe('DELETE');
      peticion.flush(null);

      expect(completado).toBe(true);
    });
  });
});
