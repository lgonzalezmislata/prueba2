import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { startWith, switchMap } from 'rxjs';

// Campo de texto de un formulario: etiqueta, campo y los errores de validación de Material.
// Con type="password" añade el botón de ver la contraseña.
// Uso: <mlt-campo-edicion etiqueta="Nombre" [control]="formulario.controls.nombre" />
@Component({
  selector: 'mlt-campo-edicion',
  imports: [ReactiveFormsModule, MatFormField, MatLabel, MatError, MatSuffix, MatInput, MatIconButton, MatIcon],
  templateUrl: './campo-edicion.html',
  styleUrl: './campo-edicion.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-campo-edicion' },
})
export class CampoEdicion {
  readonly control = input.required<FormControl<string> | FormControl<string | null>>();
  readonly etiqueta = input.required<string>();
  readonly type = input<'text' | 'password'>('text');

  protected readonly verContrasenya = signal(false);
  protected readonly tipoActual = computed(() =>
    this.type() === 'password' && this.verContrasenya() ? 'text' : this.type(),
  );

  // Cada evento del control (valor, estado, touched...) hace que se vuelva a pintar el campo, aunque sea OnPush:
  // así los errores salen también cuando el formulario hace markAllAsTouched().
  private readonly eventos = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events.pipe(startWith(null)))),
  );

  protected readonly mensajeError = computed(() => {
    this.eventos();
    return mensajeDeError(this.control().errors);
  });

  protected alternarContrasenya(): void {
    this.verContrasenya.update((ver) => !ver);
  }
}

// Pasa los errores de validación de Angular al texto que se enseña. Un error con un texto como valor (el que
// pone un validador propio o el servidor) se enseña tal cual.
function mensajeDeError(errores: ValidationErrors | null): string {
  if (!errores) {
    return '';
  }
  if (errores['required']) {
    return 'Este campo es obligatorio.';
  }
  if (errores['minlength']) {
    return `Debe tener al menos ${errores['minlength'].requiredLength} caracteres.`;
  }
  if (errores['maxlength']) {
    return `Debe tener como máximo ${errores['maxlength'].requiredLength} caracteres.`;
  }
  if (errores['email']) {
    return 'El correo electrónico no es válido.';
  }
  if (errores['pattern']) {
    return 'El formato no es válido.';
  }
  const propio = Object.values(errores).find((valor) => typeof valor === 'string');
  return propio ?? 'El valor no es válido.';
}
