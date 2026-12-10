import { ChangeDetectionStrategy, Component } from '@angular/core';

// Contenedor de una página: apila en columna lo que lleva dentro, con su espaciado.
// Uso: <mlt-pagina> <mlt-titulo ... /> <mlt-recurso ...> ... </mlt-recurso> </mlt-pagina>
@Component({
  selector: 'mlt-pagina',
  templateUrl: './mlt-pagina.html',
  styleUrl: './mlt-pagina.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MltPagina {}
