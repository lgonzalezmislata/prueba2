import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Recurso, RecursoLectura } from './recurso';

class RecursoFalso implements RecursoLectura<unknown> {
  readonly cargando = signal(false);
  readonly fallo = signal<unknown>(undefined);
  readonly tieneValor = signal(false);
  readonly valor = signal<unknown>(undefined);
  readonly recargas = vi.fn(() => true);

  isLoading = () => this.cargando();
  error = () => this.fallo();
  hasValue = () => this.tieneValor();
  value = () => this.valor();
  reload = () => this.recargas();
}

@Component({
  imports: [Recurso],
  template: `
    <mlt-recurso [recurso]="recurso">
      <ng-template let-datos><p class="ficha">{{ datos.nombre }}</p></ng-template>
    </mlt-recurso>
  `,
})
class AnfitrionConPlantilla {
  recurso = new RecursoFalso();
}

@Component({
  imports: [Recurso],
  template: `
    <mlt-recurso [recurso]="recurso" [extraerMensajes]="extraer">
      <p class="contenido">Contenido</p>
    </mlt-recurso>
  `,
})
class AnfitrionConContenido {
  recurso = new RecursoFalso();
  extraer = (error: unknown) => ['Propio: ' + String(error)];
}

describe('Recurso', () => {
  async function crearConPlantilla() {
    const fixture = TestBed.createComponent(AnfitrionConPlantilla);
    await fixture.whenStable();
    return { fixture, recurso: fixture.componentInstance.recurso, elemento: fixture.nativeElement as HTMLElement };
  }

  it('mientras carga por primera vez muestra la barra y no el contenido', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();

    recurso.cargando.set(true);
    await fixture.whenStable();

    expect(elemento.querySelector('mat-progress-bar')).toBeTruthy();
    expect(elemento.querySelector('.ficha')).toBeNull();
  });

  it('con datos pinta la plantilla con los datos del recurso', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();

    recurso.valor.set({ nombre: 'Andalucía' });
    recurso.tieneValor.set(true);
    await fixture.whenStable();

    expect(elemento.querySelector('mat-progress-bar')).toBeNull();
    expect(elemento.querySelector('.ficha')?.textContent).toBe('Andalucía');
  });

  it('durante una recarga conserva los datos y enseña la barra', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();
    recurso.valor.set({ nombre: 'Andalucía' });
    recurso.tieneValor.set(true);
    await fixture.whenStable();

    recurso.cargando.set(true);
    await fixture.whenStable();

    expect(elemento.querySelector('mat-progress-bar')).toBeTruthy();
    expect(elemento.querySelector('.ficha')?.textContent).toBe('Andalucía');
  });

  it('con un error del back muestra sus mensajes y no el contenido', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();

    recurso.fallo.set({ error: { mensajes: ['No existe la comunidad', 'Revise el código'] } });
    await fixture.whenStable();

    const mensajes = Array.from(elemento.querySelectorAll('mlt-mensajes li')).map((li) => li.textContent?.trim());
    expect(mensajes).toEqual(['No existe la comunidad', 'Revise el código']);
    expect(elemento.querySelector('.ficha')).toBeNull();
  });

  it('con un error sin mensajes del back muestra uno genérico', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();

    recurso.fallo.set({ status: 500 });
    await fixture.whenStable();

    expect(elemento.querySelector('mlt-mensajes li')?.textContent?.trim()).toBe(
      'Ha ocurrido un error inesperado.',
    );
  });

  it('con un error de red (status 0) avisa de que no hay conexión', async () => {
    const { fixture, recurso, elemento } = await crearConPlantilla();

    recurso.fallo.set({ status: 0 });
    await fixture.whenStable();

    expect(elemento.querySelector('mlt-mensajes li')?.textContent?.trim()).toBe(
      'No se puede conectar con el servidor.',
    );
  });

  it('sin plantilla proyecta el contenido cuando hay datos y usa extraerMensajes si se pasa', async () => {
    const fixture = TestBed.createComponent(AnfitrionConContenido);
    const elemento = fixture.nativeElement as HTMLElement;
    const recurso = fixture.componentInstance.recurso;
    await fixture.whenStable();
    expect(elemento.querySelector('.contenido')).toBeNull();

    recurso.tieneValor.set(true);
    recurso.valor.set([]);
    await fixture.whenStable();
    expect(elemento.querySelector('.contenido')).toBeTruthy();

    recurso.fallo.set('boom');
    await fixture.whenStable();
    expect(elemento.querySelector('mlt-mensajes li')?.textContent?.trim()).toBe('Propio: boom');
  });
});
