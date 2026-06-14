import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle } from '@ionic/angular/standalone';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Bitacora del Hogar</ion-title>
      </ion-toolbar>
    </ion-header>
  `
})
export class HeaderComponent {}
