import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-rooms-list',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Estancias (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Estancias (stub)</p>
    </ion-content>
  `
})
export class RoomsListComponent {}
