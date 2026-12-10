import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CampoLectura } from './campo-lectura';

@Component({
  imports: [CampoLectura],
  template: `<mlt-campo-lectura etiqueta="Nombre" [valor]="valor" />`,
})
class Anfitrion {
  valor: string | number | null | undefined = 'Comunitat Valenciana';
}

describe('CampoLectura', () => {
  async function crear(valor: string | number | null | undefined) {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.valor = valor;
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la etiqueta y el valor', async () => {
    const elemento = await crear('Comunitat Valenciana');

    expect(elemento.querySelector('dt')?.textContent?.trim()).toBe('Nombre');
    expect(elemento.querySelector('dd')?.textContent?.trim()).toBe('Comunitat Valenciana');
  });

  it('muestra un número como texto, incluido el cero', async () => {
    const elemento = await crear(0);

    expect(elemento.querySelector('dd')?.textContent?.trim()).toBe('0');
  });

  it.each([null, undefined, ''])('sin valor (%s) muestra un guion', async (valor) => {
    const elemento = await crear(valor);

    expect(elemento.querySelector('dd')?.textContent?.trim()).toBe('—');
  });
});
