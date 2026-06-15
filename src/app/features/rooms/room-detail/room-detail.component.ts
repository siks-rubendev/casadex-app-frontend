import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItem,
  IonNote,
  IonIcon,
  IonFab,
  IonFabButton,
  IonSpinner,
  IonButton,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  AlertController,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, trashOutline } from 'ionicons/icons';
import { CurrencyPipe } from '@angular/common';
import { RoomsService } from '../services/rooms.service';
import { Item, ItemStatus } from '../models/item.model';
import { ItemFormModalComponent } from '../item-form-modal/item-form-modal.component';

@Component({
  selector: 'app-room-detail',
  standalone: true,
  imports: [
    CurrencyPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItem,
    IonNote,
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
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/app/rooms"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ roomName() }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <ion-segment
        [value]="activeSegment()"
        (ionChange)="onSegmentChange($event)"
      >
        <ion-segment-button value="COMPRADO">
          <ion-label>Inventario</ion-label>
        </ion-segment-button>
        <ion-segment-button value="WISHLIST">
          <ion-label>Wishlist</ion-label>
        </ion-segment-button>
      </ion-segment>

      <!-- Panel Inventario -->
      <div class="segment-panel" [hidden]="activeSegment() !== 'COMPRADO'">
        @if (loadingInventory()) {
          <div class="spinner-container">
            <ion-spinner name="crescent" aria-label="Cargando inventario..."></ion-spinner>
          </div>
        } @else if (inventoryItems().length === 0) {
          <div class="empty-state">
            <svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true" style="color: var(--color-primary)">
              <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3" opacity="0.3"/>
              <rect x="25" y="35" width="50" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/>
              <path d="M35 35 V28 a15 15 0 0 1 30 0 V35" fill="none" stroke="currentColor" stroke-width="2.5"/>
              <circle cx="50" cy="55" r="4" fill="currentColor" opacity="0.6"/>
            </svg>
            <p class="empty-text">Tu inventario para {{ roomName() }} está vacío</p>
            <p class="empty-subtext">Añade los artículos que ya tienes en esta estancia</p>
            <ion-button fill="solid" color="primary" (click)="onAddItem()">
              Añadir ítem
            </ion-button>
          </div>
        } @else {
          <ion-list role="list">
            @for (item of inventoryItems(); track item.id) {
              <ion-item-sliding>
                <ion-item role="listitem" button (click)="onEditItem(item)">
                  <ion-label>
                    <h3>{{ item.name }}</h3>
                    @if (item.notes) {
                      <p>{{ item.notes }}</p>
                    }
                  </ion-label>
                  @if (item.price !== null) {
                    <ion-note slot="end">{{ item.price | currency:'EUR':'symbol':'1.2-2' }}</ion-note>
                  }
                </ion-item>
                <ion-item-options side="end">
                  <ion-item-option color="danger" (click)="onDeleteItemSwipe(item)">
                    <ion-icon
                      name="trash-outline"
                      slot="icon-only"
                      [attr.aria-label]="'Eliminar ' + item.name"
                    ></ion-icon>
                  </ion-item-option>
                </ion-item-options>
              </ion-item-sliding>
            }
          </ion-list>
        }
      </div>

      <!-- Panel Wishlist -->
      <div class="segment-panel" [hidden]="activeSegment() !== 'WISHLIST'">
        @if (loadingWishlist()) {
          <div class="spinner-container">
            <ion-spinner name="crescent" aria-label="Cargando wishlist..."></ion-spinner>
          </div>
        } @else if (wishlistItems().length === 0) {
          <div class="empty-state">
            <svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true" style="color: var(--color-primary)">
              <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3" opacity="0.3"/>
              <path d="M50 75 L20 45 A18 18 0 0 1 50 25 A18 18 0 0 1 80 45 Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
            </svg>
            <p class="empty-text">Tu wishlist para {{ roomName() }} está vacía</p>
            <p class="empty-subtext">Añade los artículos que quieres comprar para esta estancia</p>
            <ion-button fill="solid" color="primary" (click)="onAddItem()">
              Añadir ítem
            </ion-button>
          </div>
        } @else {
          <ion-list role="list">
            @for (item of wishlistItems(); track item.id) {
              <ion-item-sliding>
                <ion-item role="listitem" button (click)="onEditItem(item)">
                  <ion-label>
                    <h3>{{ item.name }}</h3>
                    @if (item.notes) {
                      <p>{{ item.notes }}</p>
                    }
                  </ion-label>
                  @if (item.price !== null) {
                    <ion-note slot="end">{{ item.price | currency:'EUR':'symbol':'1.2-2' }}</ion-note>
                  }
                </ion-item>
                <ion-item-options side="end">
                  <ion-item-option color="danger" (click)="onDeleteItemSwipe(item)">
                    <ion-icon
                      name="trash-outline"
                      slot="icon-only"
                      [attr.aria-label]="'Eliminar ' + item.name"
                    ></ion-icon>
                  </ion-item-option>
                </ion-item-options>
              </ion-item-sliding>
            }
          </ion-list>
        }
      </div>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button
          color="primary"
          [attr.aria-label]="'Añadir ítem a ' + (activeSegment() === 'COMPRADO' ? 'Inventario' : 'Wishlist')"
          (click)="onAddItem()"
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
    .segment-panel {
      min-height: 200px;
    }
  `]
})
export class RoomDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly roomsService = inject(RoomsService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly roomId = signal<string | null>(null);
  readonly roomName = signal<string>('Estancia');
  readonly activeSegment = signal<ItemStatus>('COMPRADO');

  readonly inventoryItems = signal<Item[]>([]);
  readonly wishlistItems = signal<Item[]>([]);
  readonly loadingInventory = signal(false);
  readonly loadingWishlist = signal(false);

  constructor() {
    addIcons({ addOutline, trashOutline });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('roomId');
    this.roomId.set(id);

    // Try to get room name from navigation state
    const navState = this.router.getCurrentNavigation()?.extras?.state as { roomName?: string } | null;
    const historyState = history.state as { roomName?: string } | null;
    if (navState?.roomName) {
      this.roomName.set(navState.roomName);
    } else if (historyState?.roomName) {
      this.roomName.set(historyState.roomName);
    }

    if (id) {
      this.loadItems(id, 'COMPRADO');
      this.loadItems(id, 'WISHLIST');
    }
  }

  onSegmentChange(event: CustomEvent): void {
    this.activeSegment.set(event.detail.value as ItemStatus);
  }

  private loadItems(roomId: string, status: ItemStatus): void {
    if (status === 'COMPRADO') {
      this.loadingInventory.set(true);
    } else {
      this.loadingWishlist.set(true);
    }

    this.roomsService.loadItems$(roomId, status).subscribe({
      next: (items) => {
        if (status === 'COMPRADO') {
          this.inventoryItems.set(items);
          this.loadingInventory.set(false);
        } else {
          this.wishlistItems.set(items);
          this.loadingWishlist.set(false);
        }
      },
      error: (err) => {
        if (status === 'COMPRADO') {
          this.loadingInventory.set(false);
        } else {
          this.loadingWishlist.set(false);
        }
        this.handleError(err, status);
      }
    });
  }

  async onAddItem(): Promise<void> {
    const roomId = this.roomId();
    if (!roomId) return;

    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
      componentProps: {
        roomId,
        status: this.activeSegment()
      }
    });
    await modal.present();

    const { data } = await modal.onDidDismiss<{ item: Item; action: 'saved' | 'deleted' }>();
    if (data?.action === 'saved') {
      this.addItemToList(data.item);
    }
  }

  async onEditItem(item: Item): Promise<void> {
    const roomId = this.roomId();
    if (!roomId) return;

    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
      componentProps: {
        roomId,
        status: item.status,
        item
      }
    });
    await modal.present();

    const { data } = await modal.onDidDismiss<{ item: Item; action: 'saved' | 'deleted' }>();
    if (data?.action === 'saved') {
      this.updateItemInList(data.item);
    } else if (data?.action === 'deleted') {
      this.removeItemFromList(data.item);
    }
  }

  async onDeleteItemSwipe(item: Item): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar ítem',
      message: `¿Estás seguro de que quieres eliminar "${item.name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.deleteItem(item);
          }
        }
      ]
    });
    await alert.present();
  }

  private deleteItem(item: Item): void {
    this.roomsService.deleteItem$(item.id).subscribe({
      next: () => {
        this.removeItemFromList(item);
      },
      error: (err) => {
        this.handleError(err, item.status);
      }
    });
  }

  private addItemToList(item: Item): void {
    if (item.status === 'COMPRADO') {
      this.inventoryItems.update(prev => [item, ...prev]);
    } else {
      this.wishlistItems.update(prev => [item, ...prev]);
    }
  }

  private updateItemInList(item: Item): void {
    if (item.status === 'COMPRADO') {
      this.inventoryItems.update(prev =>
        prev.map(i => i.id === item.id ? item : i)
      );
    } else {
      this.wishlistItems.update(prev =>
        prev.map(i => i.id === item.id ? item : i)
      );
    }
  }

  private removeItemFromList(item: Item): void {
    if (item.status === 'COMPRADO') {
      this.inventoryItems.update(prev => prev.filter(i => i.id !== item.id));
    } else {
      this.wishlistItems.update(prev => prev.filter(i => i.id !== item.id));
    }
  }

  private async handleError(err: { status?: number }, _context?: ItemStatus): Promise<void> {
    let message: string;
    if (err?.status === 403) {
      message = 'No tienes acceso a esta estancia.';
      const toast = await this.toastCtrl.create({
        message,
        duration: 3000,
        color: 'danger',
        position: 'bottom'
      });
      await toast.present();
      await this.router.navigate(['/app/rooms']);
      return;
    } else if (err?.status === 404) {
      message = 'El elemento no existe o fue eliminado.';
      const toast = await this.toastCtrl.create({
        message,
        duration: 3000,
        color: 'danger',
        position: 'bottom'
      });
      await toast.present();
      await this.router.navigate(['/app/rooms']);
      return;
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
