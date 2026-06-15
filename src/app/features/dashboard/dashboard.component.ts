import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { HeaderComponent } from '../../layout/header/header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IonContent, HeaderComponent],
  template: `
    <app-header></app-header>
    <ion-content>
      <p>Dashboard (stub)</p>
    </ion-content>
  `
})
export class DashboardComponent {}
