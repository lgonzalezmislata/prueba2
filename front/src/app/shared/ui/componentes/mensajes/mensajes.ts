import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

// Lista de mensajes de error. Si no hay mensajes no pinta nada.
// Uso: <mlt-mensajes [mensajes]="['El nombre es obligatorio']" />
@Component({
  selector: 'mlt-mensajes',
  templateUrl: './mensajes.html',
  styleUrl: './mensajes.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-mensajes' },
})
export class Mensajes {
  readonly mensajes = input<readonly string[]>([]);
}
