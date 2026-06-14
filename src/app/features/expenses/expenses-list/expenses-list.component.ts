import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-expenses-list',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Gastos (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Gastos (stub)</p>
    </ion-content>
  `
})
export class ExpensesListComponent {}
