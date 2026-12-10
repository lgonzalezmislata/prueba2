import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Cargando } from './cargando';

@Component({
  imports: [Cargando],
  template: `
    <mlt-cargando [cargando]="cargando" [conservar]="conservar" [mensajes]="mensajes">
      <p class="contenido">Contenido</p>
    </mlt-cargando>
  `,
})
class Anfitrion {
  cargando = false;
  conservar = false;
  mensajes: string[] = [];
}

describe('Cargando', () => {
  async function crear(configurar: (anfitrion: Anfitrion) => void) {
    const fixture = TestBed.createComponent(Anfitrion);
    configurar(fixture.componentInstance);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('cuando no carga muestra el contenido y no la barra', async () => {
    const elemento = await crear(() => {});

    expect(elemento.querySelector('.contenido')).toBeTruthy();
    expect(elemento.querySelector('mat-progress-bar')).toBeNull();
  });

  it('mientras carga muestra la barra y oculta el contenido', async () => {
    const elemento = await crear((anfitrion) => (anfitrion.cargando = true));

    expect(elemento.querySelector('mat-progress-bar')).toBeTruthy();
    expect(elemento.querySelector('.contenido')).toBeNull();
  });

  it('con conservar mantiene el contenido durante la carga', async () => {
    const elemento = await crear((anfitrion) => {
      anfitrion.cargando = true;
      anfitrion.conservar = true;
    });

    expect(elemento.querySelector('mat-progress-bar')).toBeTruthy();
    expect(elemento.querySelector('.contenido')).toBeTruthy();
  });

  it('muestra los mensajes de error', async () => {
    const elemento = await crear((anfitrion) => (anfitrion.mensajes = ['Fallo del servidor']));

    expect(elemento.querySelector('mlt-mensajes li')?.textContent?.trim()).toBe('Fallo del servidor');
  });
});
