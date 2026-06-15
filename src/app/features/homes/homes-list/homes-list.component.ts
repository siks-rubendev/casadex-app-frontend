import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  AlertController,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  chevronForwardOutline,
  homeOutline,
  pencilOutline,
  trashOutline
} from 'ionicons/icons';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { Home } from '../../../core/home-context/home.model';
import { CreateHomeModalComponent } from '../../../shared/components/create-home-modal/create-home-modal.component';

@Component({
  selector: 'app-homes-management',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonBadge
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/app/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Mis hogares</ion-title>
        <ion-buttons slot="end">
          <ion-button
            fill="clear"
            (click)="openCreateModal()"
            aria-label="Crear nuevo hogar"
          >
            <ion-icon name="add-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (homeContext.homes().length === 0) {
        <div class="empty-state">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style="color: var(--color-primary)">
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4" opacity="0.3"/>
            <path d="M60 30 L90 58 L90 90 L30 90 L30 58 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <path d="M45 90 L45 68 L75 68 L75 90" fill="none" stroke="currentColor" stroke-width="3"/>
            <path d="M30 58 L60 30 L90 58" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
          </svg>
          <p class="empty-text">Aún no tienes ningún hogar</p>
          <ion-button fill="solid" color="primary" (click)="openCreateModal()">
            Crear tu primer hogar
          </ion-button>
        </div>
      } @else {
        <ion-list role="list">
          @for (home of homeContext.homes(); track home.id) {
            <ion-item role="listitem" button (click)="navigateToMembers(home.id)">
              <ion-icon name="home-outline" slot="start" aria-hidden="true"></ion-icon>
              <ion-label>
                <h2>{{ home.name }}</h2>
              </ion-label>
              <ion-badge
                slot="end"
              >
                {{ getUserRole(home) === 'ADMIN' ? 'Admin' : 'Miembro' }}
              </ion-badge>
              <ion-icon name="chevron-forward-outline" slot="end" aria-hidden="true"></ion-icon>
              @if (getUserRole(home) === 'ADMIN') {
                <ion-buttons slot="end">
                  <ion-button
                    fill="clear"
                    (click)="renameHome($event, home)"
                    [attr.aria-label]="'Renombrar ' + home.name"
                  >
                    <ion-icon name="pencil-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                  <ion-button
                    fill="clear"
                    color="danger"
                    (click)="confirmDeleteHome($event, home)"
                    [attr.aria-label]="'Eliminar ' + home.name"
                  >
                    <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                </ion-buttons>
              }
            </ion-item>
          }
        </ion-list>
      }
    </ion-content>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
      gap: 1rem;
      text-align: center;
    }
    .empty-text {
      font-size: 1.1rem;
      color: var(--ion-color-medium);
    }
  `]
})
export class HomesManagementPage {
  protected readonly homeContext = inject(HomeContextService);
  private readonly alertCtrl = inject(AlertController);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);

  constructor() {
    addIcons({ addOutline, chevronForwardOutline, homeOutline, pencilOutline, trashOutline });
  }

  getUserRole(home: Home): 'ADMIN' | 'MEMBER' {
    return home.role;
  }

  navigateToMembers(homeId: string): void {
    this.router.navigate(['/app/settings/homes', homeId, 'members']);
  }

  async openCreateModal(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: CreateHomeModalComponent
    });
    await modal.present();
  }

  async renameHome(event: Event, home: Home): Promise<void> {
    event.stopPropagation();
    const alert = await this.alertCtrl.create({
      header: 'Renombrar hogar',
      message: 'Introduce el nuevo nombre del hogar.',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: home.name,
          placeholder: 'Nombre del hogar',
          attributes: {
            maxlength: 50,
            'aria-label': 'Nuevo nombre del hogar'
          }
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data: { name: string }) => {
            const name = data.name?.trim();
            if (!name) return false;
            this.homeContext.renameHome$(home.id, name).subscribe({
              error: () => this.showErrorToast('No se pudo renombrar el hogar.')
            });
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async confirmDeleteHome(event: Event, home: Home): Promise<void> {
    event.stopPropagation();
    const alert = await this.alertCtrl.create({
      header: 'Eliminar hogar',
      message: `¿Estás seguro de que quieres eliminar "${home.name}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.homeContext.deleteHome$(home.id).subscribe({
              error: (err) => {
                if (err?.status === 403) {
                  this.showErrorToast('No tienes permiso para realizar esta acción.');
                } else if (err?.status === 404) {
                  this.showErrorToast('El hogar no existe o fue eliminado.');
                } else {
                  this.showErrorToast('No se pudo eliminar el hogar.');
                }
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  private async showErrorToast(message: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color: 'danger',
      position: 'bottom'
    });
    await toast.present();
  }
}
