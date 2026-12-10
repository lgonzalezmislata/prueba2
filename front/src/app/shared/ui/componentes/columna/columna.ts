import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  input,
  TemplateRef,
} from '@angular/core';

// Una columna de mlt-tabla. No pinta nada: solo dice a la tabla qué campo mostrar y cómo.
//   <mlt-columna campo="nombre" titulo="Nombre" destacada />
//   <mlt-columna campo="comunidadAutonoma.nombre" titulo="Comunidad" secundaria />
// Una columna de acciones lleva una plantilla que recibe la fila (let-fila) y se pinta en cada fila:
//   <mlt-columna campo="acciones" titulo="" accion>
//     <ng-template let-fila><button class="c-boton" type="button" (click)="borrar(fila)">Borrar</button></ng-template>
//   </mlt-columna>
@Component({
  selector: 'mlt-columna',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Columna {
  /** Nombre del campo de la fila; admite rutas con puntos (`comunidadAutonoma.nombre`). Es también el id de la columna. */
  readonly campo = input.required<string>();
  readonly titulo = input('');
  /** El texto va en negrita: la columna principal de la fila. */
  readonly destacada = input(false, { transform: booleanAttribute });
  /** El texto va atenuado: dato de apoyo. */
  readonly secundaria = input(false, { transform: booleanAttribute });
  /** Columna de acciones: pinta su plantilla en cada fila y el click no cuenta como fila pulsada. */
  readonly accion = input(false, { transform: booleanAttribute });

  /** La plantilla de la acción: solo la que cuelga directamente de la columna. */
  readonly plantilla = contentChild(TemplateRef, { descendants: false });
}
