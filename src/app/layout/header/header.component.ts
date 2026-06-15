import { Component, inject } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  ActionSheetController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { homeOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { HomePickerComponent } from '../../shared/components/home-picker/home-picker.component';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonButtons, IonButton, IonIcon, HomePickerComponent],
  template: `
    <ion-header>
      <ion-toolbar color="primary" mode="md">
        <ion-buttons slot="start">
          <app-home-picker></app-home-picker>
        </ion-buttons>
        <span class="header-title" aria-hidden="true">Bitácora del Hogar</span>
        <ion-buttons slot="end">
          <ion-button
            fill="clear"
            color="light"
            (click)="openUserMenu()"
            aria-label="Menú de usuario"
          >
            <ion-icon name="person-circle-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `,
  styles: [`
    .header-title {
      flex: 1;
      text-align: center;
      color: white;
      font-size: 1rem;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 0 8px;
      min-width: 0;
    }
  `]
})
export class HeaderComponent {
  private readonly actionSheetCtrl = inject(ActionSheetController);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  constructor() {
    addIcons({ homeOutline, logOutOutline, personCircleOutline });
  }

  async openUserMenu(): Promise<void> {
    const sheet = await this.actionSheetCtrl.create({
      header: 'Mi cuenta',
      buttons: [
        {
          text: 'Mis hogares',
          icon: 'home-outline',
          handler: () => { this.router.navigate(['/app/settings/homes']); }
        },
        {
          text: 'Cerrar sesión',
          icon: 'log-out-outline',
          role: 'destructive',
          handler: () => { this.auth.logout$().subscribe(); }
        },
        { text: 'Cancelar', role: 'cancel' }
      ]
    });
    await sheet.present();
  }
}
