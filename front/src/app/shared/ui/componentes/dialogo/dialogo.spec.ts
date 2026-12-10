import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { Dialogo } from './dialogo';

@Component({
  imports: [Dialogo],
  template: `
    <mlt-dialogo titulo="Editar comunidad">
      <p class="contenido">Contenido del diálogo</p>
    </mlt-dialogo>
  `,
})
class Contenido {}

describe('Dialogo', () => {
  let referencia: MatDialogRef<Contenido>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Contenido] }).compileComponents();
    referencia = TestBed.inject(MatDialog).open(Contenido);
    TestBed.tick();
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  it('muestra el título y proyecta el contenido', () => {
    const marco = document.body.querySelector('mlt-dialogo')!;

    expect(marco.querySelector('h2')?.textContent?.trim()).toBe('Editar comunidad');
    expect(marco.querySelector('.c-dialogo__contenido .contenido')?.textContent).toBe('Contenido del diálogo');
  });

  it('el botón de cerrar cierra el diálogo', async () => {
    const cerrado = vi.fn();
    referencia.afterClosed().subscribe(cerrado);

    (document.body.querySelector('button[aria-label="Cerrar"]') as HTMLElement).click();

    await vi.waitFor(() => expect(cerrado).toHaveBeenCalled(), { timeout: 2000 });
    expect(TestBed.inject(MatDialog).openDialogs.length).toBe(0);
  });
});
