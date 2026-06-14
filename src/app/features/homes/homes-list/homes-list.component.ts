import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-homes-list',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Hogares (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Hogares (stub)</p>
    </ion-content>
  `
})
export class HomesListComponent {}
