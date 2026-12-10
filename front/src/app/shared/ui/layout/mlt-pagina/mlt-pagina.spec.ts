import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MltPagina } from './mlt-pagina';

@Component({
  imports: [MltPagina],
  template: `
    <mlt-pagina>
      <h1 class="titulo">Título</h1>
      <p class="texto">Contenido</p>
    </mlt-pagina>
  `,
})
class Anfitrion {}

describe('MltPagina', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Anfitrion] }).compileComponents();
  });

  it('proyecta el contenido dentro del contenedor de layout', async () => {
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    const contenedor = (fixture.nativeElement as HTMLElement).querySelector(
      'mlt-pagina > .l-flex',
    );

    expect(contenedor).toBeTruthy();
    expect(contenedor!.querySelector('.titulo')?.textContent).toBe('Título');
    expect(contenedor!.querySelector('.texto')?.textContent).toBe('Contenido');
  });
});
