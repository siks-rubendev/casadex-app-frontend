import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

@Component({
  selector: 'app-documents-list',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Documentos (stub)</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <p>Documentos (stub)</p>
    </ion-content>
  `
})
export class DocumentsListComponent {}
