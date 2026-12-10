import { booleanAttribute, ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';

import { Mensajes } from '../mensajes/mensajes';

// Barra de progreso mientras carga, los mensajes de error y el contenido proyectado cuando termina.
// Con `conservar` el contenido sigue visible durante una recarga (la barra se ve igualmente).
// Uso: <mlt-cargando [cargando]="cargando" [mensajes]="errores"> ...contenido... </mlt-cargando>
@Component({
  selector: 'mlt-cargando',
  imports: [MatProgressBar, Mensajes],
  templateUrl: './cargando.html',
  styleUrl: './cargando.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-cargando' },
})
export class Cargando {
  readonly cargando = input(false, { transform: booleanAttribute });
  readonly conservar = input(false, { transform: booleanAttribute });
  readonly mensajes = input<readonly string[]>([]);
}
