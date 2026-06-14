import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Registro (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Registro (stub)</p>
    </ion-content>
  `
})
export class RegisterComponent {}
