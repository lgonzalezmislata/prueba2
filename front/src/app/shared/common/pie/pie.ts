import { ChangeDetectionStrategy, Component } from '@angular/core';

// El pie del marco: un texto mínimo.
@Component({
  selector: 'mlt-pie',
  templateUrl: './pie.html',
  styleUrl: './pie.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Pie {}
