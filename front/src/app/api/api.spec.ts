import { HttpErrorResponse } from '@angular/common/http';
import { API_BASE_URL, apiUrl, mensajesError } from './api';

describe('api', () => {
  describe('API_BASE_URL', () => {
    it('es la URL del back', () => {
      expect(API_BASE_URL).toBe('http://localhost:8080');
    });
  });

  describe('apiUrl', () => {
    it('monta la URL sin segmentos', () => {
      expect(apiUrl('comunidades-autonomas')).toBe('http://localhost:8080/comunidades-autonomas');
    });

    it('añade segmentos string y number', () => {
      expect(apiUrl('comunidades-autonomas', '10')).toBe('http://localhost:8080/comunidades-autonomas/10');
      expect(apiUrl('comunidades-autonomas', 10, 'municipios')).toBe(
        'http://localhost:8080/comunidades-autonomas/10/municipios',
      );
    });

    it('codifica los segmentos', () => {
      expect(apiUrl('municipios', 'a b/c?d')).toBe('http://localhost:8080/municipios/a%20b%2Fc%3Fd');
    });

    it('no deja dobles barras', () => {
      expect(apiUrl('/comunidades-autonomas/', 10)).toBe('http://localhost:8080/comunidades-autonomas/10');
    });
  });

  describe('mensajesError', () => {
    it('devuelve los mensajes del cuerpo', () => {
      const error = new HttpErrorResponse({ status: 400, error: { mensajes: ['Falta el nombre', 'Código repetido'] } });
      expect(mensajesError(error)).toEqual(['Falta el nombre', 'Código repetido']);
    });

    it('devuelve un mensaje genérico sin cuerpo', () => {
      const error = new HttpErrorResponse({ status: 500 });
      expect(mensajesError(error)).toEqual(['Ha ocurrido un error inesperado.']);
    });

    it('devuelve un mensaje genérico si mensajes no es un array de strings', () => {
      const error = new HttpErrorResponse({ status: 400, error: { mensajes: [1, 2] } });
      expect(mensajesError(error)).toEqual(['Ha ocurrido un error inesperado.']);
    });

    it('avisa de que no hay conexión con el estado 0', () => {
      const error = new HttpErrorResponse({ status: 0 });
      expect(mensajesError(error)).toEqual(['No se puede conectar con el servidor.']);
    });

    it('devuelve un mensaje genérico si no es un HttpErrorResponse', () => {
      expect(mensajesError(new Error('boom'))).toEqual(['Ha ocurrido un error inesperado.']);
      expect(mensajesError('texto')).toEqual(['Ha ocurrido un error inesperado.']);
      expect(mensajesError(null)).toEqual(['Ha ocurrido un error inesperado.']);
      expect(mensajesError(undefined)).toEqual(['Ha ocurrido un error inesperado.']);
    });
  });
});
