import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Titulo } from './titulo';

@Component({
  imports: [Titulo],
  template: `
    <mlt-titulo [tamanyo-xl]="xl" titulo="Municipios" [icono]="icono" [descripcion]="descripcion" />
  `,
})
class Anfitrion {
  xl = false;
  icono: string | undefined = 'location_city';
  descripcion: string | undefined = 'Los municipios de cada comunidad.';
}

describe('Titulo', () => {
  async function crear(configurar: (anfitrion: Anfitrion) => void = () => {}) {
    const fixture = TestBed.createComponent(Anfitrion);
    configurar(fixture.componentInstance);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el título como h2, el icono y la descripción', async () => {
    const elemento = await crear();

    expect(elemento.querySelector('h2')?.textContent?.trim()).toBe('Municipios');
    expect(elemento.querySelector('h1')).toBeNull();
    expect(elemento.querySelector('mat-icon')?.textContent?.trim()).toBe('location_city');
    expect(elemento.querySelector('.c-titulo__descripcion')?.textContent?.trim()).toBe(
      'Los municipios de cada comunidad.',
    );
  });

  it('con tamanyo-xl el título es un h1', async () => {
    const elemento = await crear((anfitrion) => (anfitrion.xl = true));

    expect(elemento.querySelector('h1')?.textContent?.trim()).toBe('Municipios');
    expect(elemento.querySelector('h2')).toBeNull();
    expect(elemento.querySelector('mlt-titulo')?.classList).toContain('c-titulo--xl');
  });

  it('sin icono ni descripción no los pinta', async () => {
    const elemento = await crear((anfitrion) => {
      anfitrion.icono = undefined;
      anfitrion.descripcion = undefined;
    });

    expect(elemento.querySelector('mat-icon')).toBeNull();
    expect(elemento.querySelector('.c-titulo__descripcion')).toBeNull();
  });
});
