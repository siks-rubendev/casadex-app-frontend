import { Component, OnInit, computed, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonButton,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonBadge,
  IonSpinner,
  AlertController,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  timeOutline,
  downloadOutline,
  trashOutline,
  createOutline
} from 'ionicons/icons';
import { DocumentsService } from '../services/documents.service';
import {
  Document,
  ExpiryStatus,
  computeExpiryStatus,
  docTypeLabel
} from '../models/document.model';
import { DocumentUploadModalComponent } from '../document-upload-modal/document-upload-modal.component';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonBadge,
    IonSpinner
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/app/documents"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ doc()?.name ?? 'Documento' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button
            fill="clear"
            color="light"
            (click)="onEdit()"
            [attr.aria-label]="'Editar documento'"
          >
            <ion-icon name="create-outline" slot="icon-only" aria-hidden="true"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (loading()) {
        <div class="spinner-container">
          <ion-spinner name="crescent" aria-label="Cargando documento..."></ion-spinner>
        </div>
      } @else if (doc()) {
        <ion-card>
          <ion-card-header>
            <ion-card-title>{{ doc()!.name }}</ion-card-title>
            <ion-card-subtitle>{{ getDocTypeLabel(doc()!.doc_type) }}</ion-card-subtitle>
          </ion-card-header>

          <ion-card-content>
            <ion-list lines="none">
              <ion-item>
                <ion-icon name="calendar-outline" slot="start" aria-hidden="true"></ion-icon>
                <ion-label>
                  <p>Subido el</p>
                  <h3>{{ doc()!.created_at | date:'dd/MM/yyyy' }}</h3>
                </ion-label>
              </ion-item>

              @if (doc()!.warranty_expires) {
                <ion-item>
                  <ion-icon name="time-outline" slot="start" aria-hidden="true"></ion-icon>
                  <ion-label>
                    <p>Vence el</p>
                    <h3>{{ doc()!.warranty_expires | date:'dd/MM/yyyy' }}</h3>
                  </ion-label>
                  @if (expiryStatus() === 'expiring-soon') {
                    <ion-badge
                      color="warning"
                      slot="end"
                      role="status"
                      [attr.aria-label]="'Vence en menos de 30 días'"
                    >Vence pronto</ion-badge>
                  } @else if (expiryStatus() === 'expired') {
                    <ion-badge
                      color="danger"
                      slot="end"
                      role="status"
                      [attr.aria-label]="'Documento vencido'"
                    >Vencido</ion-badge>
                  }
                </ion-item>
              }
            </ion-list>

            <div class="action-buttons">
              <ion-button
                expand="block"
                color="primary"
                (click)="onDownload()"
                [disabled]="downloading()"
                [attr.aria-busy]="downloading()"
              >
                @if (downloading()) {
                  <ion-spinner name="crescent" slot="start" aria-label="Descargando..."></ion-spinner>
                } @else {
                  <ion-icon name="download-outline" slot="start" aria-hidden="true"></ion-icon>
                }
                Descargar
              </ion-button>

              <ion-button
                expand="block"
                color="danger"
                fill="outline"
                (click)="onDelete()"
              >
                <ion-icon name="trash-outline" slot="start" aria-hidden="true"></ion-icon>
                Eliminar documento
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>
      }
    </ion-content>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 3rem 1rem;
    }
    .action-buttons {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
  `]
})
export class DocumentDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly documentsService = inject(DocumentsService);
  private readonly modalCtrl = inject(ModalController);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly doc = signal<Document | null>(null);
  readonly loading = signal(true);
  readonly downloading = signal(false);
  readonly error = signal<string | null>(null);

  readonly expiryStatus = computed<ExpiryStatus>(() => {
    const d = this.doc();
    if (!d?.warranty_expires) return 'none';
    return computeExpiryStatus(d.warranty_expires);
  });

  constructor() {
    addIcons({
      calendarOutline,
      timeOutline,
      downloadOutline,
      trashOutline,
      createOutline
    });
  }

  ngOnInit(): void {
    const docId = this.route.snapshot.paramMap.get('docId');
    if (docId) {
      this.loadDocument(docId);
    }
  }

  private loadDocument(docId: string): void {
    this.loading.set(true);
    this.documentsService.getDocument$(docId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (doc) => {
        this.doc.set(doc);
        this.loading.set(false);
      },
      error: (err) => {
        this.handleError(err);
        this.loading.set(false);
      }
    });
  }

  async onEdit(): Promise<void> {
    const currentDoc = this.doc();
    if (!currentDoc) return;

    const modal = await this.modalCtrl.create({
      component: DocumentUploadModalComponent,
      componentProps: {
        homeId: currentDoc.home_id,
        doc: currentDoc
      }
    });
    await modal.present();

    const { data } = await modal.onDidDismiss<{ doc: Document; action: 'created' | 'updated' }>();
    if (data?.action === 'updated') {
      this.doc.set(data.doc);
    }
  }

  async onDownload(): Promise<void> {
    const currentDoc = this.doc();
    if (!currentDoc) return;

    this.downloading.set(true);
    this.documentsService.downloadDocument$(currentDoc.id).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = globalThis.document.createElement('a');
        a.href = url;
        // G-S2: Sanear el nombre antes de asignarlo como atributo download
        const safeName = currentDoc.name
          .replace(/[/\\\r\n\x00-\x1f]/g, '')
          .trim() || 'documento';
        a.download = safeName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
        this.downloading.set(false);
      },
      error: (err) => {
        this.handleError(err);
        this.downloading.set(false);
      }
    });
  }

  async onDelete(): Promise<void> {
    const currentDoc = this.doc();
    if (!currentDoc) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar documento',
      message: `¿Estás seguro de que quieres eliminar "${currentDoc.name}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.deleteDocument(currentDoc.id);
          }
        }
      ]
    });
    await alert.present();
  }

  private deleteDocument(docId: string): void {
    this.documentsService.deleteDocument$(docId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => {
        this.router.navigate(['/app/documents']);
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  getDocTypeLabel(docType: Document['doc_type']): string {
    return docTypeLabel(docType);
  }

  private async handleError(err: { status?: number }): Promise<void> {
    let message: string;
    if (err?.status === 403) {
      message = 'No tienes permiso para realizar esta acción.';
    } else if (err?.status === 404) {
      message = 'El documento no existe o fue eliminado.';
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
    this.error.set(message);

    // RF-12: Si 404 al cargar detalle, navegar a /app/documents
    if (err?.status === 404) {
      await this.router.navigate(['/app/documents']);
    }
  }
}
