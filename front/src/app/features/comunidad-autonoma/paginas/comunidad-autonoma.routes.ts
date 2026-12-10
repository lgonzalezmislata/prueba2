import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./comunidad-autonoma-listado/comunidad-autonoma-listado').then(
        (m) => m.ComunidadAutonomaListado,
      ),
  },
];
