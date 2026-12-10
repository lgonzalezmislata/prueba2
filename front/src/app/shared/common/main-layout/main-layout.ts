import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Cabecera } from '../cabecera/cabecera';
import { MenuLateral } from '../menu-lateral/menu-lateral';
import { Pie } from '../pie/pie';

// El marco de la app: cabecera arriba, menú lateral a la izquierda, la página en el centro y el pie abajo.
@Component({
  selector: 'mlt-main-layout',
  imports: [RouterOutlet, Cabecera, MenuLateral, Pie],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {}
