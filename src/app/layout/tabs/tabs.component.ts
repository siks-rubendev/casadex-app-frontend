import { Component } from '@angular/core';
import {
  IonTabs,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  home,
  businessOutline,
  business,
  documentTextOutline,
  documentText,
  constructOutline,
  construct,
  walletOutline,
  wallet
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home">
          <ion-icon name="home-outline"></ion-icon>
          <ion-label>Inicio</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="rooms">
          <ion-icon name="business-outline"></ion-icon>
          <ion-label>Estancias</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="documents">
          <ion-icon name="document-text-outline"></ion-icon>
          <ion-label>Documentos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="tasks">
          <ion-icon name="construct-outline"></ion-icon>
          <ion-label>Mantenimiento</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="expenses">
          <ion-icon name="wallet-outline"></ion-icon>
          <ion-label>Gastos</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `
})
export class TabsComponent {
  constructor() {
    addIcons({
      homeOutline, home,
      businessOutline, business,
      documentTextOutline, documentText,
      constructOutline, construct,
      walletOutline, wallet
    });
  }
}
