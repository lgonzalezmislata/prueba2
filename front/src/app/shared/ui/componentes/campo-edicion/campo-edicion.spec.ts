import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';

import { CampoEdicion } from './campo-edicion';

@Component({
  imports: [CampoEdicion],
  template: `<mlt-campo-edicion etiqueta="Nombre" [control]="control" [type]="type" />`,
})
class Anfitrion {
  control = new FormControl<string>('', { nonNullable: true, validators: [Validators.required] });
  type: 'text' | 'password' = 'text';
}

describe('CampoEdicion', () => {
  async function crear(configurar: (anfitrion: Anfitrion) => void = () => {}) {
    const fixture = TestBed.createComponent(Anfitrion);
    configurar(fixture.componentInstance);
    await fixture.whenStable();
    return { fixture, anfitrion: fixture.componentInstance, elemento: fixture.nativeElement as HTMLElement };
  }

  it('muestra la etiqueta y el valor del control', async () => {
    const { elemento } = await crear((anfitrion) => anfitrion.control.setValue('Aragón'));

    expect(elemento.querySelector('mat-label')?.textContent?.trim()).toBe('Nombre');
    expect(elemento.querySelector('input')?.value).toBe('Aragón');
  });

  it('escribir en el campo actualiza el control', async () => {
    const { fixture, anfitrion, elemento } = await crear();
    const input = elemento.querySelector('input')!;

    input.value = 'Galicia';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(anfitrion.control.value).toBe('Galicia');
  });

  it('no muestra error hasta que el control está tocado', async () => {
    const { elemento } = await crear();

    expect(elemento.querySelector('mat-error')).toBeNull();
  });

  it('un control required tocado y vacío muestra el error de obligatorio', async () => {
    const { fixture, anfitrion, elemento } = await crear();

    anfitrion.control.markAsTouched();
    await fixture.whenStable();

    expect(elemento.querySelector('mat-error')?.textContent?.trim()).toBe('Este campo es obligatorio.');
  });

  it('el error desaparece al escribir un valor válido', async () => {
    const { fixture, anfitrion, elemento } = await crear();
    anfitrion.control.markAsTouched();
    await fixture.whenStable();

    anfitrion.control.setValue('Murcia');
    await fixture.whenStable();

    expect(elemento.querySelector('mat-error')).toBeNull();
  });

  it('un error propio de texto se muestra tal cual', async () => {
    const { fixture, anfitrion, elemento } = await crear((a) => a.control.setValue('x'));

    anfitrion.control.setErrors({ servidor: 'Ya existe una comunidad con ese nombre.' });
    anfitrion.control.markAsTouched();
    await fixture.whenStable();

    expect(elemento.querySelector('mat-error')?.textContent?.trim()).toBe(
      'Ya existe una comunidad con ese nombre.',
    );
  });

  it('con type password oculta el texto y el botón lo alterna', async () => {
    const { fixture, elemento } = await crear((anfitrion) => (anfitrion.type = 'password'));
    const input = elemento.querySelector('input')!;
    const boton = elemento.querySelector('button')!;

    expect(input.type).toBe('password');

    boton.click();
    await fixture.whenStable();
    expect(input.type).toBe('text');

    boton.click();
    await fixture.whenStable();
    expect(input.type).toBe('password');
  });

  it('con type text no pinta el botón de ver la contraseña', async () => {
    const { elemento } = await crear();

    expect(elemento.querySelector('button')).toBeNull();
  });
});
