import { Routes } from '@angular/router';

export const DOCUMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./documents-list/documents-list.component')
        .then(m => m.DocumentsListPage)
  },
  {
    path: ':docId',
    loadComponent: () =>
      import('./document-detail/document-detail.component')
        .then(m => m.DocumentDetailPage)
  }
];
