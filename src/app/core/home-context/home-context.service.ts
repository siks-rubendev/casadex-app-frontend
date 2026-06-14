import { Injectable, signal } from '@angular/core';
import { Home } from './home.model';

@Injectable({ providedIn: 'root' })
export class HomeContextService {
  readonly activeHome = signal<Home | null>(null);
}
