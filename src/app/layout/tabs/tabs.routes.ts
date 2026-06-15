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
      {
        path: 'settings',
        children: [
          {
            path: 'homes',
            loadComponent: () =>
              import('../../features/homes/homes-list/homes-list.component')
                .then(m => m.HomesManagementPage)
          },
          {
            path: 'homes/:id/members',
            loadComponent: () =>
              import('../../features/homes/home-members/home-members.component')
                .then(m => m.HomeMembersComponent)
          }
        ]
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' }
    ]
  }
];
