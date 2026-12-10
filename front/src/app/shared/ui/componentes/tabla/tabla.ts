import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { MatCard } from '@angular/material/card';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';

import { Columna } from '../columna/columna';
import { RECURSO_DATOS } from '../recurso/recurso-datos';

// Tabla de datos con las columnas que se declaran dentro con <mlt-columna>. Es genérica: no conoce ningún modelo.
// Las filas salen del input `datos` o, si no se pasa, del mlt-recurso que la contiene:
//   <mlt-recurso [recurso]="recursoListado">
//     <mlt-tabla pulsable (filaPulsada)="abrir($event)">
//       <mlt-columna campo="nombre" titulo="Nombre" destacada />
//       <mlt-columna campo="acciones" titulo="" accion>
//         <ng-template let-fila><button class="c-boton" type="button" (click)="borrar(fila)">Borrar</button></ng-template>
//       </mlt-columna>
//     </mlt-tabla>
//   </mlt-recurso>
// Con `pulsable`, pulsar una fila (o Intro sobre ella) emite `filaPulsada` con la fila; pulsar dentro de una
// columna de acción no la emite.
// T es `any` por defecto porque, dentro de un mlt-recurso, el tipo de las filas no se conoce en la plantilla:
// así `(filaPulsada)="abrir($event)"` acepta el método de la página con su tipo.
@Component({
  selector: 'mlt-tabla',
  imports: [
    NgTemplateOutlet,
    MatCard,
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    MatNoDataRow,
  ],
  templateUrl: './tabla.html',
  styleUrl: './tabla.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-tabla' },
})
export class Tabla<T = any> {
  /** Las filas. Si no se pasa, se usan las del mlt-recurso que contiene la tabla. */
  readonly datos = input<readonly T[] | null | undefined>();
  readonly pulsable = input(false, { transform: booleanAttribute });
  readonly textoVacio = input('No hay datos.');
  readonly filaPulsada = output<T>();

  protected readonly columnas = contentChildren(Columna);
  private readonly datosRecurso = inject(RECURSO_DATOS, { optional: true });

  protected readonly campos = computed(() => this.columnas().map((columna) => columna.campo()));
  protected readonly filas = computed<readonly T[]>(() => {
    const datos = this.datos() ?? this.datosRecurso?.();
    return Array.isArray(datos) ? datos : [];
  });

  /** El valor del campo de una fila; `comunidadAutonoma.nombre` entra en el objeto anidado. */
  protected valor(fila: T, campo: string): unknown {
    return campo
      .split('.')
      .reduce<unknown>((actual, parte) => (actual as Record<string, unknown> | null | undefined)?.[parte], fila);
  }

  protected pulsar(fila: T): void {
    if (this.pulsable()) {
      this.filaPulsada.emit(fila);
    }
  }

  // Intro solo cuenta si el foco está en la fila, no en un botón de dentro
  protected pulsarConTeclado(fila: T, evento: Event): void {
    if (evento.target === evento.currentTarget) {
      this.pulsar(fila);
    }
  }
}
