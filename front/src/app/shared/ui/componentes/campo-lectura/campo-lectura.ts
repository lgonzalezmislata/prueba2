import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from '@angular/core';

// Etiqueta y valor de un dato, para el modo lectura. Sin valor muestra un guion.
// Uso: <mlt-campo-lectura etiqueta="Nombre" [valor]="comunidad.nombre" />
@Component({
  selector: 'mlt-campo-lectura',
  templateUrl: './campo-lectura.html',
  styleUrl: './campo-lectura.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-campo-lectura' },
})
export class CampoLectura {
  readonly etiqueta = input.required<string>();
  readonly valor = input<string | number | null | undefined>();

  protected readonly texto = computed(() => {
    const valor = this.valor();
    return valor === null || valor === undefined || valor === '' ? '—' : String(valor);
  });
}
