import { Component, Input, OnInit, ViewChild, ElementRef, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSpinner,
  IonIcon,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { DocumentsService } from '../services/documents.service';
import { Document, DocType } from '../models/document.model';

// Solo se acepta https://
const HTTPS_PATTERN = /^https:\/\/.+/;

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

@Component({
  selector: 'app-document-upload-modal',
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
    IonSelect,
    IonSelectOption,
    IonSegment,
    IonSegmentButton,
    IonLabel,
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
            [attr.aria-label]="'Cerrar formulario'"
          >
            <ion-icon name="close-outline" slot="icon-only" aria-hidden="true"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>{{ doc ? 'Editar documento' : 'Añadir documento' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button
            (click)="onSubmit()"
            [disabled]="!formValid() || saving()"
            [attr.aria-label]="'Guardar documento'"
            [attr.aria-busy]="saving()"
          >
            @if (saving()) {
              <ion-spinner name="crescent" slot="start" aria-label="Guardando..."></ion-spinner>
            } @else {
              Guardar
            }
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Selector de modo (solo en creación) -->
      @if (!doc) {
        <ion-segment
          [value]="uploadMode()"
          (ionChange)="onUploadModeChange($event)"
          aria-label="Modo de subida"
        >
          <ion-segment-button value="file">
            <ion-label>Archivo</ion-label>
          </ion-segment-button>
          <ion-segment-button value="link">
            <ion-label>Enlace externo</ion-label>
          </ion-segment-button>
        </ion-segment>
      }

      <form [formGroup]="form">
        <ion-list lines="none">
          <!-- Campo nombre -->
          <ion-item>
            <ion-input
              #nameInput
              formControlName="name"
              label="Nombre del documento *"
              labelPlacement="floating"
              autocomplete="off"
              [attr.aria-describedby]="nameInvalid ? 'name-error' : null"
              [attr.aria-invalid]="nameInvalid"
            ></ion-input>
          </ion-item>
          @if (nameInvalid) {
            <p
              id="name-error"
              class="error-text"
              role="alert"
              aria-live="polite"
            >El nombre es obligatorio y debe tener menos de 200 caracteres.</p>
          }

          <!-- Campo tipo -->
          <ion-item>
            <ion-select
              formControlName="doc_type"
              label="Tipo de documento"
              labelPlacement="floating"
            >
              <ion-select-option [value]="null">Sin tipo</ion-select-option>
              <ion-select-option value="ESCRITURA">Escritura</ion-select-option>
              <ion-select-option value="GARANTIA">Garantía</ion-select-option>
              <ion-select-option value="CONTRATO">Contrato</ion-select-option>
              <ion-select-option value="SEGURO">Seguro</ion-select-option>
              <ion-select-option value="OTRO">Otro</ion-select-option>
            </ion-select>
          </ion-item>

          <!-- Campo fecha de caducidad -->
          <ion-item>
            <ion-input
              formControlName="warranty_expires"
              type="date"
              label="Fecha de caducidad"
              labelPlacement="floating"
            ></ion-input>
          </ion-item>

          <!-- Solo si uploadMode === 'file' y no estamos en modo edición -->
          @if (!doc && uploadMode() === 'file') {
            <ion-item>
              <ion-label>Seleccionar archivo</ion-label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                (change)="onFileChange($event)"
                [attr.aria-label]="'Seleccionar archivo para subir'"
                [attr.aria-describedby]="fileError() ? 'file-error' : null"
                style="margin-top: 0.5rem; width: 100%"
              />
            </ion-item>
            @if (fileError()) {
              <p
                id="file-error"
                class="error-text"
                role="alert"
                aria-live="polite"
              >{{ fileError() }}</p>
            }
            @if (selectedFileName()) {
              <p class="file-name">{{ selectedFileName() }}</p>
            }
          }

          <!-- Solo si uploadMode === 'link' y no estamos en modo edición -->
          @if (!doc && uploadMode() === 'link') {
            <ion-item>
              <ion-input
                formControlName="external_url"
                type="url"
                label="URL del enlace *"
                labelPlacement="floating"
                placeholder="https://..."
                [attr.aria-describedby]="urlInvalid ? 'url-error' : null"
                [attr.aria-invalid]="urlInvalid"
              ></ion-input>
            </ion-item>
            @if (urlInvalid) {
              <p
                id="url-error"
                class="error-text"
                role="alert"
                aria-live="polite"
              >Introduce una URL válida (https://...)</p>
            }
          }
        </ion-list>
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
    .file-name {
      font-size: 0.9rem;
      color: var(--ion-color-medium);
      padding: 0.25rem 1rem;
      margin: 0;
    }
  `]
})
export class DocumentUploadModalComponent implements OnInit {
  @Input() homeId!: string;
  @Input() doc?: Document;

  @ViewChild('nameInput', { read: ElementRef }) nameInputRef?: ElementRef;

  private readonly fb = inject(FormBuilder);
  private readonly documentsService = inject(DocumentsService);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly saving = signal(false);
  readonly fileError = signal<string | null>(null);
  readonly selectedFileName = signal<string | null>(null);
  readonly uploadMode = signal<'file' | 'link'>('file');

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    doc_type: [null as DocType | null],
    warranty_expires: [null as string | null],
    file: [null as File | null],
    external_url: [null as string | null, [Validators.pattern(HTTPS_PATTERN)]]
  });

  constructor() {
    addIcons({ closeOutline });
  }

  ngOnInit(): void {
    if (this.doc) {
      // Modo edición: pre-rellenar campos
      this.form.patchValue({
        name: this.doc.name,
        doc_type: this.doc.doc_type,
        warranty_expires: this.doc.warranty_expires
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
    const ctrl = this.form.controls['external_url'];
    return ctrl.invalid && ctrl.touched;
  }

  formValid(): boolean {
    const mode = this.uploadMode();
    const nameCtrl = this.form.controls['name'];
    if (nameCtrl.invalid) return false;

    if (!this.doc) {
      if (mode === 'file') {
        // Requiere archivo seleccionado y sin errores
        return this.form.controls['file'].value !== null && this.fileError() === null;
      } else {
        // Requiere URL válida
        const urlCtrl = this.form.controls['external_url'];
        return urlCtrl.valid && !!urlCtrl.value;
      }
    }
    return true;
  }

  onUploadModeChange(event: CustomEvent): void {
    this.uploadMode.set(event.detail.value as 'file' | 'link');
    // Limpiar errores de archivo al cambiar de modo
    this.fileError.set(null);
    this.selectedFileName.set(null);
    this.form.patchValue({ file: null, external_url: null });
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // G-S1: Validar extensión
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      this.fileError.set('Tipo de archivo no permitido. Usa PDF, imagen o Word.');
      this.form.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    // G-S1: Validar MIME type
    if (!file.type || !ALLOWED_MIME_TYPES.includes(file.type)) {
      this.fileError.set('Tipo de fichero no permitido.');
      this.form.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    // Validar tamaño
    if (file.size > MAX_SIZE_BYTES) {
      this.fileError.set('El archivo supera el límite de 10 MB.');
      this.form.patchValue({ file: null });
      this.selectedFileName.set(null);
      return;
    }

    this.fileError.set(null);
    this.form.patchValue({ file });
    this.selectedFileName.set(`${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
  }

  onSubmit(): void {
    if (!this.formValid() || this.saving()) return;

    this.form.markAllAsTouched();
    if (!this.formValid()) return;

    this.saving.set(true);
    this.form.disable();

    const { name, doc_type, warranty_expires } = this.form.value;

    if (this.doc) {
      // Modo edición: solo metadatos
      this.documentsService.updateDocument$(this.doc.id, {
        name: name ?? undefined,
        doc_type: doc_type ?? null,
        warranty_expires: warranty_expires ?? null
      }).pipe(
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: (updated) => {
          this.saving.set(false);
          this.modalCtrl.dismiss({ doc: updated, action: 'updated' });
        },
        error: (err) => {
          this.saving.set(false);
          this.form.enable();
          this.handleError(err);
        }
      });
    } else {
      // Modo creación
      const mode = this.uploadMode();
      if (mode === 'file') {
        const file = this.form.controls['file'].value;
        this.documentsService.createDocument$(this.homeId, {
          name: name!,
          doc_type: doc_type ?? null,
          warranty_expires: warranty_expires ?? null,
          file: file!
        }).pipe(
          takeUntilDestroyed(this.destroyRef)
        ).subscribe({
          next: (created) => {
            this.saving.set(false);
            this.modalCtrl.dismiss({ doc: created, action: 'created' });
          },
          error: (err) => {
            this.saving.set(false);
            this.form.enable();
            this.handleError(err);
          }
        });
      } else {
        // Modo enlace externo
        const external_url = this.form.controls['external_url'].value;
        this.documentsService.createDocument$(this.homeId, {
          name: name!,
          doc_type: doc_type ?? null,
          warranty_expires: warranty_expires ?? null,
          external_url: external_url ?? undefined
        }).pipe(
          takeUntilDestroyed(this.destroyRef)
        ).subscribe({
          next: (created) => {
            this.saving.set(false);
            this.modalCtrl.dismiss({ doc: created, action: 'created' });
          },
          error: (err) => {
            this.saving.set(false);
            this.form.enable();
            this.handleError(err);
          }
        });
      }
    }
  }

  dismiss(): void {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  private async handleError(err: { status?: number }): Promise<void> {
    let message: string;
    if (err?.status === 403) {
      message = 'No tienes permiso para realizar esta acción.';
    } else if (err?.status === 413) {
      message = 'El fichero supera el tamaño máximo permitido.';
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
