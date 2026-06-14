import { Routes } from '@angular/router';

export const HOMES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./homes-list/homes-list.component').then(m => m.HomesListComponent)
  }
];
