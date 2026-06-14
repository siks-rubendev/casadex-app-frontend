import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Login (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Login (stub)</p>
    </ion-content>
  `
})
export class LoginComponent {}
