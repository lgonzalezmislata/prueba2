import { booleanAttribute, ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

// Título de una página: icono, título y descripción. Con el atributo tamanyo-xl es el título principal (h1, más grande).
// Uso: <mlt-titulo tamanyo-xl titulo="Municipios" icono="location_city" descripcion="Los municipios de cada comunidad." />
@Component({
  selector: 'mlt-titulo',
  imports: [MatIcon],
  templateUrl: './titulo.html',
  styleUrl: './titulo.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-titulo', '[class.c-titulo--xl]': 'tamanyoXl()' },
})
export class Titulo {
  readonly titulo = input.required<string>();
  readonly icono = input<string>();
  readonly descripcion = input<string>();
  readonly tamanyoXl = input(false, { alias: 'tamanyo-xl', transform: booleanAttribute });
}
