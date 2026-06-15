import { Component, Input, OnInit, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonList,
  IonItem,
  IonInput,
  IonTextarea,
  IonSpinner,
  IonIcon,
  AlertController,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, trashOutline } from 'ionicons/icons';
import { RoomsService } from '../services/rooms.service';
import { Item, ItemStatus } from '../models/item.model';

// Accepts http:// and https:// only
const URL_PATTERN = /^https?:\/\/.+/;

@Component({
  selector: 'app-item-form-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonSpinner,
    IonIcon
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-button
            fill="clear"
            color="light"
            (click)="dismiss()"
            aria-label="Cerrar formulario"
          >
            <ion-icon name="close-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>{{ item ? 'Editar ítem' : 'Nuevo ítem' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button
            (click)="onSubmit()"
            [disabled]="form.invalid || saving()"
            aria-label="Guardar ítem"
          >
            @if (saving()) {
              <ion-spinner name="crescent" slot="start"></ion-spinner>
            } @else {
              Guardar
            }
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form [formGroup]="form">
        <ion-list lines="none">
          <ion-item>
            <ion-input
              #nameInput
              formControlName="name"
              label="Nombre del ítem *"
              labelPlacement="floating"
              autocomplete="off"
              aria-label="Nombre del ítem"
              [attr.aria-describedby]="nameInvalid ? 'name-error' : null"
              [attr.aria-invalid]="nameInvalid"
            ></ion-input>
          </ion-item>
          @if (nameInvalid) {
            <p
              id="name-error"
              class="error-text"
              role="alert"
            >
              @if (form.controls['name'].hasError('required')) {
                El nombre es obligatorio.
              } @else if (form.controls['name'].hasError('maxlength')) {
                Máximo 100 caracteres.
              }
            </p>
          }

          <ion-item>
            <ion-input
              formControlName="price"
              type="number"
              label="Precio (€)"
              labelPlacement="floating"
              inputmode="decimal"
              placeholder="0,00"
              aria-label="Precio en euros"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              formControlName="purchase_url"
              type="url"
              label="Enlace de compra"
              labelPlacement="floating"
              placeholder="https://..."
              aria-label="Enlace de compra"
              [attr.aria-describedby]="urlInvalid ? 'url-error' : null"
              [attr.aria-invalid]="urlInvalid"
            ></ion-input>
          </ion-item>
          @if (urlInvalid) {
            <p
              id="url-error"
              class="error-text"
              role="alert"
            >
              Introduce una URL válida (https://...)
            </p>
          }

          <ion-item>
            <ion-textarea
              formControlName="notes"
              label="Notas"
              labelPlacement="floating"
              [rows]="3"
              aria-label="Notas adicionales"
            ></ion-textarea>
          </ion-item>
        </ion-list>

        @if (item) {
          <div class="delete-section">
            <ion-button
              expand="block"
              color="danger"
              fill="outline"
              (click)="onDelete()"
            >
              <ion-icon name="trash-outline" slot="start"></ion-icon>
              Eliminar ítem
            </ion-button>
          </div>
        }
      </form>
    </ion-content>
  `,
  styles: [`
    .error-text {
      color: var(--ion-color-danger);
      font-size: 0.85rem;
      padding: 0.25rem 1rem 0.5rem;
      margin: 0;
    }
    .delete-section {
      padding: 1rem;
      margin-top: 1rem;
      border-top: 1px solid var(--ion-color-light);
    }
  `]
})
export class ItemFormModalComponent implements OnInit {
  @Input() roomId!: string;
  @Input() status!: ItemStatus;
  @Input() item?: Item;

  @ViewChild('nameInput', { read: ElementRef }) nameInputRef?: ElementRef;

  private readonly fb = inject(FormBuilder);
  private readonly roomsService = inject(RoomsService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  readonly saving = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    price: [null as number | null, [Validators.min(0), Validators.max(9999999.99)]],
    purchase_url: [null as string | null, [Validators.pattern(URL_PATTERN)]],
    notes: [null as string | null, [Validators.maxLength(500)]]
  });

  constructor() {
    addIcons({ closeOutline, trashOutline });
  }

  ngOnInit(): void {
    if (this.item) {
      this.form.patchValue({
        name: this.item.name,
        price: this.item.price,
        purchase_url: this.item.purchase_url,
        notes: this.item.notes
      });
    }

    // Focus the name input after modal opens
    setTimeout(() => {
      const el = this.nameInputRef?.nativeElement?.querySelector('input');
      el?.focus();
    }, 300);
  }

  get nameInvalid(): boolean {
    const ctrl = this.form.controls['name'];
    return ctrl.invalid && ctrl.touched;
  }

  get urlInvalid(): boolean {
    const ctrl = this.form.controls['purchase_url'];
    return ctrl.invalid && ctrl.touched;
  }

  onSubmit(): void {
    if (this.form.invalid || this.saving()) return;

    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    this.form.disable();

    const { name, price, purchase_url, notes } = this.form.value;

    if (this.item) {
      // Edit mode
      this.roomsService.updateItem$(this.item.id, {
        name: name ?? undefined,
        price: price ?? null,
        purchase_url: purchase_url ?? null,
        notes: notes ?? null
      }).subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.modalCtrl.dismiss({ item: updated, action: 'saved' });
        },
        error: (err) => {
          this.saving.set(false);
          this.form.enable();
          this.handleError(err);
        }
      });
    } else {
      // Create mode
      this.roomsService.createItem$(this.roomId, {
        name: name!,
        status: this.status,
        price: price ?? null,
        purchase_url: purchase_url ?? null,
        notes: notes ?? null
      }).subscribe({
        next: (created) => {
          this.saving.set(false);
          this.modalCtrl.dismiss({ item: created, action: 'saved' });
        },
        error: (err) => {
          this.saving.set(false);
          this.form.enable();
          this.handleError(err);
        }
      });
    }
  }

  async onDelete(): Promise<void> {
    if (!this.item) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar ítem',
      message: `¿Estás seguro de que quieres eliminar "${this.item.name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.deleteItem();
          }
        }
      ]
    });
    await alert.present();
  }

  private deleteItem(): void {
    if (!this.item) return;

    this.roomsService.deleteItem$(this.item.id).subscribe({
      next: () => {
        this.modalCtrl.dismiss({ item: this.item, action: 'deleted' });
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  dismiss(): void {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  private async handleError(err: { status?: number }): Promise<void> {
    let message: string;
    if (err?.status === 403) {
      message = 'No tienes permiso para realizar esta acción.';
    } else if (err?.status === 404) {
      message = 'El elemento no existe o fue eliminado.';
    } else if (err?.status === 422) {
      message = 'Datos inválidos. Comprueba los campos e inténtalo de nuevo.';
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
