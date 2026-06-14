import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Inicio (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Dashboard (stub)</p>
    </ion-content>
  `
})
export class DashboardComponent {}
