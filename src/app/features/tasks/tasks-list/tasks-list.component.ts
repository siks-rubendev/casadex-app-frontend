import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Mantenimiento (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Mantenimiento (stub)</p>
    </ion-content>
  `
})
export class TasksListComponent {}
