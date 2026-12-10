import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Columna } from '../columna/columna';
import { Recurso, RecursoLectura } from '../recurso/recurso';
import { Tabla } from './tabla';

interface Fila {
  id: number;
  nombre: string;
  comunidad: { nombre: string };
}

const FILAS: Fila[] = [
  { id: 1, nombre: 'Valencia', comunidad: { nombre: 'Comunitat Valenciana' } },
  { id: 2, nombre: 'Sevilla', comunidad: { nombre: 'Andalucía' } },
];

@Component({
  imports: [Tabla, Columna],
  template: `
    <mlt-tabla [datos]="datos" [pulsable]="pulsable" textoVacio="Sin municipios" (filaPulsada)="pulsadas.push($event)">
      <mlt-columna campo="nombre" titulo="Nombre" destacada />
      <mlt-columna campo="comunidad.nombre" titulo="Comunidad" secundaria />
      <mlt-columna campo="acciones" titulo="Acciones" accion>
        <ng-template let-fila><button type="button" class="borrar" (click)="borradas.push(fila)">Borrar</button></ng-template>
      </mlt-columna>
    </mlt-tabla>
  `,
})
class Anfitrion {
  datos: Fila[] = FILAS;
  pulsable = true;
  pulsadas: Fila[] = [];
  borradas: Fila[] = [];
}

@Component({
  imports: [Recurso, Tabla, Columna],
  template: `
    <mlt-recurso [recurso]="recurso">
      <mlt-tabla><mlt-columna campo="nombre" titulo="Nombre" /></mlt-tabla>
    </mlt-recurso>
  `,
})
class AnfitrionConRecurso {
  recurso: RecursoLectura = {
    isLoading: () => false,
    error: () => undefined,
    hasValue: () => true,
    value: () => FILAS,
    reload: () => true,
  };
}

describe('Tabla', () => {
  async function crear(configurar: (anfitrion: Anfitrion) => void = () => {}) {
    const fixture = TestBed.createComponent(Anfitrion);
    configurar(fixture.componentInstance);
    await fixture.whenStable();
    return { fixture, anfitrion: fixture.componentInstance, elemento: fixture.nativeElement as HTMLElement };
  }

  const textos = (lista: NodeListOf<Element>) => Array.from(lista).map((e) => e.textContent?.trim());

  it('renderiza las cabeceras de las columnas', async () => {
    const { elemento } = await crear();

    expect(textos(elemento.querySelectorAll('th'))).toEqual(['Nombre', 'Comunidad', 'Acciones']);
  });

  it('renderiza una fila por dato con los valores, también los de rutas con puntos', async () => {
    const { elemento } = await crear();
    const filas = elemento.querySelectorAll('tr.c-tabla__fila');

    expect(filas.length).toBe(2);
    expect(textos(filas[0].querySelectorAll('td')).slice(0, 2)).toEqual(['Valencia', 'Comunitat Valenciana']);
    expect(textos(filas[1].querySelectorAll('td')).slice(0, 2)).toEqual(['Sevilla', 'Andalucía']);
  });

  it('aplica los estilos de columna destacada y secundaria', async () => {
    const { elemento } = await crear();
    const celdas = elemento.querySelectorAll('tr.c-tabla__fila')[0].querySelectorAll('td');

    expect(celdas[0].classList).toContain('c-tabla__celda--destacada');
    expect(celdas[1].classList).toContain('c-tabla__celda--secundaria');
  });

  it('sin datos muestra el texto de vacío', async () => {
    const { elemento } = await crear((anfitrion) => (anfitrion.datos = []));

    expect(elemento.querySelectorAll('tr.c-tabla__fila').length).toBe(0);
    expect(elemento.querySelector('.c-tabla__vacio')?.textContent?.trim()).toBe('Sin municipios');
  });

  it('con pulsable emite filaPulsada con la fila pulsada', async () => {
    const { fixture, anfitrion, elemento } = await crear();

    (elemento.querySelectorAll('tr.c-tabla__fila')[1] as HTMLElement).click();
    await fixture.whenStable();

    expect(anfitrion.pulsadas).toEqual([FILAS[1]]);
  });

  it('con pulsable, Intro sobre la fila emite filaPulsada', async () => {
    const { fixture, anfitrion, elemento } = await crear();

    elemento
      .querySelectorAll('tr.c-tabla__fila')[0]
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();

    expect(anfitrion.pulsadas).toEqual([FILAS[0]]);
  });

  it('sin pulsable no emite filaPulsada', async () => {
    const { fixture, anfitrion, elemento } = await crear((a) => (a.pulsable = false));

    (elemento.querySelectorAll('tr.c-tabla__fila')[0] as HTMLElement).click();
    await fixture.whenStable();

    expect(anfitrion.pulsadas).toEqual([]);
  });

  it('el botón de la columna de acción recibe la fila y no emite filaPulsada', async () => {
    const { fixture, anfitrion, elemento } = await crear();

    (elemento.querySelectorAll('button.borrar')[1] as HTMLElement).click();
    await fixture.whenStable();

    expect(anfitrion.borradas).toEqual([FILAS[1]]);
    expect(anfitrion.pulsadas).toEqual([]);
  });

  it('dentro de un mlt-recurso toma las filas del recurso sin pasarle datos', async () => {
    const fixture = TestBed.createComponent(AnfitrionConRecurso);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(textos(elemento.querySelectorAll('tr.c-tabla__fila td'))).toEqual(['Valencia', 'Sevilla']);
  });
});
