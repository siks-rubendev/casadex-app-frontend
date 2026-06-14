import { Routes } from '@angular/router';
import { TabsComponent } from './tabs.component';

export const TABS_ROUTES: Routes = [
  {
    path: '',
    component: TabsComponent,
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('../../features/dashboard/dashboard.component')
            .then(m => m.DashboardComponent)
      },
      {
        path: 'rooms',
        loadChildren: () =>
          import('../../features/rooms/rooms.routes').then(m => m.ROOMS_ROUTES)
      },
      {
        path: 'documents',
        loadChildren: () =>
          import('../../features/documents/documents.routes')
            .then(m => m.DOCUMENTS_ROUTES)
      },
      {
        path: 'tasks',
        loadChildren: () =>
          import('../../features/tasks/tasks.routes').then(m => m.TASKS_ROUTES)
      },
      {
        path: 'expenses',
        loadChildren: () =>
          import('../../features/expenses/expenses.routes')
            .then(m => m.EXPENSES_ROUTES)
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  }
];
