import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'comunidades-autonomas' },
      {
        path: 'comunidades-autonomas',
        loadChildren: () =>
          import('./features/comunidad-autonoma/paginas/comunidad-autonoma.routes').then(
            (m) => m.routes,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'comunidades-autonomas' },
];
