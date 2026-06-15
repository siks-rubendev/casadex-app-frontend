import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonChip,
  IonIcon,
  IonLabel,
  ActionSheetController,
  ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { homeOutline, addOutline, checkmarkOutline } from 'ionicons/icons';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { CreateHomeModalComponent } from '../create-home-modal/create-home-modal.component';

@Component({
  selector: 'app-home-picker',
  standalone: true,
  imports: [CommonModule, IonChip, IonIcon, IonLabel],
  template: `
    <ion-chip
      [attr.aria-label]="'Hogar activo: ' + (homeContext.activeHome()?.name ?? 'Sin hogar') + '. Pulsa para cambiar.'"
      (click)="openPicker()"
      color="light"
    >
      <ion-icon name="home-outline" aria-hidden="true"></ion-icon>
      <ion-label>{{ homeContext.activeHome()?.name ?? 'Sin hogar' }}</ion-label>
    </ion-chip>
  `,
  styles: [`
    ion-chip {
      max-width: 180px;
    }
    ion-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `]
})
export class HomePickerComponent {
  protected readonly homeContext = inject(HomeContextService);
  private readonly actionSheetCtrl = inject(ActionSheetController);
  private readonly modalCtrl = inject(ModalController);

  constructor() {
    addIcons({ homeOutline, addOutline, checkmarkOutline });
  }

  async openPicker(): Promise<void> {
    const homes = this.homeContext.homes();
    const activeId = this.homeContext.activeHome()?.id;

    if (homes.length === 0) {
      await this.openCreateModal();
      return;
    }

    const homeButtons = homes.map(h => ({
      text: h.name,
      icon: h.id === activeId ? 'checkmark-outline' : 'home-outline',
      handler: () => {
        this.homeContext.setActiveHome(h.id);
      }
    }));

    const sheet = await this.actionSheetCtrl.create({
      header: 'Seleccionar hogar',
      buttons: [
        ...homeButtons,
        {
          text: '+ Nuevo hogar',
          icon: 'add-outline',
          handler: () => {
            // Slight delay to let action sheet close first
            setTimeout(() => this.openCreateModal(), 200);
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });
    await sheet.present();
  }

  private async openCreateModal(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: CreateHomeModalComponent
    });
    await modal.present();
  }
}
