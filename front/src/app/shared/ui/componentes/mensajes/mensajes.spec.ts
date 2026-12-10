import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Mensajes } from './mensajes';

@Component({
  imports: [Mensajes],
  template: `<mlt-mensajes [mensajes]="mensajes" />`,
})
class Anfitrion {
  mensajes: string[] = [];
}

describe('Mensajes', () => {
  async function crear(mensajes: string[]) {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.mensajes = mensajes;
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('pinta un elemento por cada mensaje', async () => {
    const elemento = await crear(['El nombre es obligatorio', 'El código ya existe']);
    const items = Array.from(elemento.querySelectorAll('li')).map((li) => li.textContent?.trim());

    expect(items).toEqual(['El nombre es obligatorio', 'El código ya existe']);
    expect(elemento.querySelector('ul')?.getAttribute('role')).toBe('alert');
  });

  it('sin mensajes no pinta nada', async () => {
    const elemento = await crear([]);

    expect(elemento.querySelector('ul')).toBeNull();
    expect(elemento.querySelector('li')).toBeNull();
  });
});
