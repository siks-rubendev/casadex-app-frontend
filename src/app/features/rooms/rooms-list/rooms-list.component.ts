import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonFab,
  IonFabButton,
  IonSpinner,
  IonButton,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  chevronForwardOutline,
  homeOutline,
  trashOutline
} from 'ionicons/icons';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { RoomsService } from '../services/rooms.service';
import { Room } from '../models/room.model';

@Component({
  selector: 'app-rooms-list',
  standalone: true,
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonButton,
    IonItemSliding,
    IonItemOptions,
    IonItemOption
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Estancias</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      @if (loading()) {
        <div class="spinner-container">
          <ion-spinner name="crescent" aria-label="Cargando estancias..."></ion-spinner>
        </div>
      } @else if (!currentHomeId()) {
        <div class="empty-state">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style="color: var(--color-primary)">
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4" opacity="0.3"/>
            <path d="M60 30 L90 58 L90 90 L30 90 L30 58 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <path d="M45 90 L45 68 L75 68 L75 90" fill="none" stroke="currentColor" stroke-width="3"/>
          </svg>
          <p class="empty-text">Selecciona un hogar para ver sus estancias</p>
        </div>
      } @else if (rooms().length === 0) {
        <div class="empty-state">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style="color: var(--color-primary)">
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4" opacity="0.3"/>
            <path d="M60 30 L90 58 L90 90 L30 90 L30 58 Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <path d="M45 90 L45 68 L75 68 L75 90" fill="none" stroke="currentColor" stroke-width="3"/>
            <path d="M30 58 L60 30 L90 58" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
          </svg>
          <p class="empty-text">Aún no tienes estancias en este hogar</p>
          <p class="empty-subtext">Añade tu primera estancia para organizar tu inventario</p>
          <ion-button fill="solid" color="primary" (click)="onAddRoom()">
            Añadir estancia
          </ion-button>
        </div>
      } @else {
        <ion-list role="list">
          @for (room of rooms(); track room.id) {
            <ion-item-sliding>
              <ion-item
                role="listitem"
                button
                [routerLink]="['/app/rooms', room.id]"
                [state]="{ roomName: room.name }"
              >
                <ion-icon [name]="room.icon ?? 'home-outline'" slot="start" aria-hidden="true"></ion-icon>
                <ion-label>{{ room.name }}</ion-label>
                <ion-icon name="chevron-forward-outline" slot="end" aria-hidden="true"></ion-icon>
              </ion-item>
              <ion-item-options side="end">
                <ion-item-option color="danger" (click)="onDeleteRoom(room)">
                  <ion-icon
                    name="trash-outline"
                    slot="icon-only"
                    [attr.aria-label]="'Eliminar ' + room.name"
                  ></ion-icon>
                </ion-item-option>
              </ion-item-options>
            </ion-item-sliding>
          }
        </ion-list>
      }

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button
          color="primary"
          aria-label="Añadir estancia"
          [disabled]="isCreatingRoom()"
          (click)="onAddRoom()"
        >
          <ion-icon name="add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 3rem 1rem;
    }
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
      margin: 0;
    }
    .empty-subtext {
      font-size: 0.95rem;
      color: var(--ion-color-medium);
      margin: 0;
    }
  `]
})
export class RoomsListPage {
  private readonly homeContext = inject(HomeContextService);
  private readonly roomsService = inject(RoomsService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly currentHomeId = computed(() => this.homeContext.activeHome()?.id ?? null);

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isCreatingRoom = signal(false);

  constructor() {
    addIcons({ addOutline, chevronForwardOutline, homeOutline, trashOutline });

    effect(() => {
      const homeId = this.currentHomeId();
      if (homeId) {
        this.loadRooms(homeId);
      } else {
        this.rooms.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadRooms(homeId: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.roomsService.loadRooms$(homeId).subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.loading.set(false);
      },
      error: (err) => {
        this.handleError(err);
        this.loading.set(false);
      }
    });
  }

  async onAddRoom(): Promise<void> {
    if (this.isCreatingRoom()) return;

    const alert = await this.alertCtrl.create({
      header: 'Nueva estancia',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Nombre de la estancia',
          attributes: {
            maxlength: 100,
            'aria-label': 'Nombre de la estancia'
          }
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Crear',
          handler: (data: { name: string }) => {
            const name = data.name?.trim();
            if (!name) return false;
            if (this.isCreatingRoom()) return false;
            this.createRoom(name);
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  private createRoom(name: string): void {
    const homeId = this.currentHomeId();
    if (!homeId) return;

    this.isCreatingRoom.set(true);
    this.roomsService.createRoom$(homeId, { name, icon: 'home-outline' }).subscribe({
      next: (newRoom) => {
        this.rooms.update(prev => [newRoom, ...prev]);
        this.isCreatingRoom.set(false);
      },
      error: (err) => {
        this.handleError(err);
        this.isCreatingRoom.set(false);
      }
    });
  }

  async onDeleteRoom(room: Room): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar estancia',
      message: `¿Estás seguro de que quieres eliminar "${room.name}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.deleteRoom(room);
          }
        }
      ]
    });
    await alert.present();
  }

  private deleteRoom(room: Room): void {
    this.roomsService.deleteRoom$(room.id).subscribe({
      next: () => {
        this.rooms.update(prev => prev.filter(r => r.id !== room.id));
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  private async handleError(err: { status?: number }): Promise<void> {
    let message: string;
    if (err?.status === 403) {
      message = 'No tienes permiso para realizar esta acción.';
    } else if (err?.status === 404) {
      message = 'El elemento no existe o fue eliminado.';
    } else if (err?.status === 429) {
      message = 'Demasiadas solicitudes. Inténtalo más tarde.';
    } else {
      message = 'Se produjo un error. Inténtalo de nuevo.';
    }

    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color: 'danger',
      position: 'bottom'
    });
    await toast.present();
  }
}
