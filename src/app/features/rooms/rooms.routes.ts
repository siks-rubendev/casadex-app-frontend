import { Routes } from '@angular/router';

export const ROOMS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./rooms-list/rooms-list.component')
        .then(m => m.RoomsListPage)
  },
  {
    path: ':roomId',
    loadComponent: () =>
      import('./room-detail/room-detail.component')
        .then(m => m.RoomDetailPage)
  }
];
