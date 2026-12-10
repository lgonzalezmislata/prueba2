import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { mensajesError } from '../../../../api/api';
import { ComunidadAutonoma } from '../../../../api/comunidad-autonoma/comunidad-autonoma.model';
import { ComunidadAutonomaApi } from '../../../../api/comunidad-autonoma/comunidad-autonoma-api';
import { CampoEdicion } from '../../../../shared/ui/componentes/campo-edicion/campo-edicion';
import { CampoLectura } from '../../../../shared/ui/componentes/campo-lectura/campo-lectura';
import { Dialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';

/** Cómo se abre el diálogo: `detalle` en lectura, `crear` en edición con el código editable, `editar` en edición con el código fijo. */
export type ModoDialogoComunidadAutonoma = 'detalle' | 'crear' | 'editar';

export interface DatosDialogoComunidadAutonoma {
  titulo: string;
  modo: ModoDialogoComunidadAutonoma;
  comunidadAutonoma?: ComunidadAutonoma;
}

/** Lo que se está viendo ahora dentro del diálogo. */
type ModoPantalla = 'lectura' | 'edicion';

// Detalle, alta y edición de una comunidad autónoma en un único diálogo con dos modos: lectura y edición.
// Se abre con DialogoComunidadAutonomaService.open(). Se cierra devolviendo la comunidad guardada, o null si no se guarda.
@Component({
  imports: [ReactiveFormsModule, Dialogo, CampoLectura, CampoEdicion, Mensajes],
  templateUrl: './dialogo-comunidad-autonoma.html',
})
export class DialogoComunidadAutonoma {
  protected readonly data = inject<DatosDialogoComunidadAutonoma>(MAT_DIALOG_DATA);
  private readonly referencia =
    inject<MatDialogRef<DialogoComunidadAutonoma, ComunidadAutonoma | null>>(MatDialogRef);
  private readonly comunidadAutonomaApi = inject(ComunidadAutonomaApi);

  protected readonly modo = signal<ModoPantalla>(this.data.modo === 'detalle' ? 'lectura' : 'edicion');
  protected readonly guardando = signal(false);
  protected readonly mensajes = signal<string[]>([]);

  protected readonly formulario = new FormGroup({
    codigo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    this.cargarFormulario();
  }

  protected editar(): void {
    this.cargarFormulario();
    this.mensajes.set([]);
    this.modo.set('edicion');
  }

  /** Desde el detalle vuelve a lectura; al crear o editar directamente cierra sin guardar. */
  protected cancelar(): void {
    if (this.data.modo === 'detalle') {
      this.mensajes.set([]);
      this.modo.set('lectura');
    } else {
      this.cerrar();
    }
  }

  protected guardar(): void {
    if (this.guardando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { codigo, nombre } = this.formulario.getRawValue();
    const peticion =
      this.data.modo === 'crear'
        ? this.comunidadAutonomaApi.create({ codigo, nombre })
        : this.comunidadAutonomaApi.update(codigo, nombre);

    this.guardando.set(true);
    this.mensajes.set([]);
    peticion.subscribe({
      next: (guardada) => this.referencia.close(guardada),
      error: (error) => {
        this.guardando.set(false);
        this.mensajes.set(mensajesError(error));
      },
    });
  }

  protected cerrar(): void {
    this.referencia.close(null);
  }

  // Deja el formulario con los datos de la comunidad (vacío al crear). El código solo se puede escribir al crear.
  private cargarFormulario(): void {
    const comunidad = this.data.comunidadAutonoma;
    this.formulario.reset({ codigo: comunidad?.codigo ?? '', nombre: comunidad?.nombre ?? '' });
    if (this.data.modo === 'crear') {
      this.formulario.controls.codigo.enable();
    } else {
      this.formulario.controls.codigo.disable();
    }
  }
}
