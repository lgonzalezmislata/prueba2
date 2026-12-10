import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { Cargando } from '../cargando/cargando';
import { RECURSO_DATOS } from './recurso-datos';

/** Lo mínimo que `mlt-recurso` necesita de un `httpResource`; un `HttpResourceRef` lo cumple. */
export interface RecursoLectura<T = unknown> {
  isLoading(): boolean;
  error(): unknown;
  hasValue(): boolean;
  value(): T;
  reload(): boolean;
}

/** Convierte un error en la lista de mensajes que se enseña. Por defecto lee `error.error.mensajes`. */
export type ExtraerMensajes = (error: unknown) => string[];

const MENSAJE_SIN_CONEXION = 'No se puede conectar con el servidor.';
const MENSAJE_GENERICO = 'Ha ocurrido un error inesperado.';

// Lee los mensajes de forma estructural ({ error: { mensajes: string[] } }, lo que devuelve el back dentro de
// un HttpErrorResponse), porque shared/ui no puede importar de api/.
function mensajesPorDefecto(error: unknown): string[] {
  const cuerpo = (error as { error?: unknown } | null | undefined)?.error;
  const mensajes = (cuerpo as { mensajes?: unknown } | null | undefined)?.mensajes;
  if (Array.isArray(mensajes) && mensajes.length > 0 && mensajes.every((m) => typeof m === 'string')) {
    return mensajes as string[];
  }
  const status = (error as { status?: unknown } | null | undefined)?.status;
  return [status === 0 ? MENSAJE_SIN_CONEXION : MENSAJE_GENERICO];
}

// Recibe un httpResource: enseña la barra mientras carga, los mensajes si falla y el contenido cuando hay datos.
//
// Los datos le llegan al contenido de dos maneras:
//  - Un mlt-tabla de dentro los recibe solo (mlt-recurso proporciona RECURSO_DATOS), sin pasarle nada:
//      <mlt-recurso [recurso]="recursoListado">
//        <mlt-tabla pulsable (filaPulsada)="abrir($event)"> <mlt-columna campo="nombre" titulo="Nombre" /> </mlt-tabla>
//      </mlt-recurso>
//  - Cualquier otro contenido (una ficha...) los recibe con una plantilla que cuelga directamente del recurso:
//      <mlt-recurso [recurso]="recursoFicha">
//        <ng-template let-comunidad> <mlt-campo-lectura etiqueta="Nombre" [valor]="comunidad.nombre" /> </ng-template>
//      </mlt-recurso>
// Para sacar los mensajes de otra forma, `extraerMensajes` recibe una función.
@Component({
  selector: 'mlt-recurso',
  imports: [Cargando, NgTemplateOutlet],
  templateUrl: './recurso.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: RECURSO_DATOS, useFactory: () => inject(Recurso).datos }],
})
export class Recurso {
  readonly recurso = input.required<RecursoLectura>();
  readonly extraerMensajes = input<ExtraerMensajes>(mensajesPorDefecto);

  /** La plantilla `<ng-template let-datos>` del contenido, si la hay. */
  protected readonly plantilla = contentChild(TemplateRef, { descendants: false });

  /** Los datos del recurso, o `undefined` mientras no los haya (cargando por primera vez o con error). */
  readonly datos = computed(() => {
    const recurso = this.recurso();
    return recurso.hasValue() ? recurso.value() : undefined;
  });

  protected readonly mensajes = computed(() => {
    const error = this.recurso().error();
    return error === undefined || error === null ? [] : this.extraerMensajes()(error);
  });
}
