import { Component, computed, effect, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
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
  IonBadge,
  IonFab,
  IonFabButton,
  IonSpinner,
  IonButton,
  IonSegment,
  IonSegmentButton,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline,
  chevronForwardOutline,
  documentOutline,
  shieldCheckmarkOutline,
  readerOutline,
  umbrellaOutline,
  attachOutline
} from 'ionicons/icons';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { DocumentsService } from '../services/documents.service';
import { Document, DocType, computeExpiryStatus, ExpiryStatus, docTypeIcon, docTypeLabel } from '../models/document.model';
import { DocumentUploadModalComponent } from '../document-upload-modal/document-upload-modal.component';

@Component({
  selector: 'app-documents-list',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonBadge,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonButton,
    IonSegment,
    IonSegmentButton
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Documentos</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <!-- Filtro de tipo -->
      <div class="filter-bar">
        <ion-segment
          [value]="activeFilter() ?? 'ALL'"
          (ionChange)="onFilterChange($event)"
          scrollable="true"
          aria-label="Filtrar documentos por tipo"
        >
          <ion-segment-button value="ALL">
            <ion-label>Todos</ion-label>
          </ion-segment-button>
          <ion-segment-button value="ESCRITURA">
            <ion-label>Escrituras</ion-label>
          </ion-segment-button>
          <ion-segment-button value="GARANTIA">
            <ion-label>Garantías</ion-label>
          </ion-segment-button>
          <ion-segment-button value="CONTRATO">
            <ion-label>Contratos</ion-label>
          </ion-segment-button>
          <ion-segment-button value="SEGURO">
            <ion-label>Seguros</ion-label>
          </ion-segment-button>
          <ion-segment-button value="OTRO">
            <ion-label>Otros</ion-label>
          </ion-segment-button>
        </ion-segment>
      </div>

      @if (loading()) {
        <div class="spinner-container">
          <ion-spinner name="crescent" aria-label="Cargando documentos..."></ion-spinner>
        </div>
      } @else if (!currentHomeId()) {
        <div class="empty-state">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style="color: var(--color-primary)">
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4" opacity="0.3"/>
            <rect x="30" y="28" width="60" height="70" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>
            <line x1="42" y1="48" x2="78" y2="48" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="42" y1="60" x2="78" y2="60" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="42" y1="72" x2="62" y2="72" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
          <p class="empty-text">Selecciona un hogar para ver sus documentos</p>
        </div>
      } @else if (filteredDocuments().length === 0 && activeFilter() === null) {
        <div class="empty-state">
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" style="color: var(--color-primary)">
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="4" opacity="0.3"/>
            <rect x="30" y="28" width="60" height="70" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>
            <line x1="42" y1="48" x2="78" y2="48" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="42" y1="60" x2="78" y2="60" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="42" y1="72" x2="62" y2="72" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="85" cy="85" r="18" fill="var(--color-surface, #fff8f6)" stroke="currentColor" stroke-width="3"/>
            <path d="M85 76 L85 90" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
            <circle cx="85" cy="95" r="2.5" fill="currentColor"/>
          </svg>
          <p class="empty-text">Aún no tienes documentos en este hogar</p>
          <p class="empty-subtext">Guarda escrituras, garantías y contratos en un solo lugar</p>
          <ion-button fill="solid" color="primary" (click)="onAddDocument()">
            Añadir documento
          </ion-button>
        </div>
      } @else if (filteredDocuments().length === 0) {
        <div class="empty-state no-results">
          <p class="empty-text">No hay documentos de este tipo</p>
        </div>
      } @else {
        <ion-list role="list">
          @for (doc of filteredDocuments(); track doc.id) {
            <ion-item
              role="listitem"
              button
              [routerLink]="['/app/documents', doc.id]"
            >
              <ion-icon
                [name]="getDocTypeIcon(doc.doc_type)"
                slot="start"
                aria-hidden="true"
              ></ion-icon>
              <ion-label>
                <h3>{{ doc.name }}</h3>
                <p>{{ getDocTypeLabel(doc.doc_type) }} · {{ doc.created_at | date:'dd/MM/yyyy' }}</p>
              </ion-label>
              @if (getExpiryStatus(doc) === 'expiring-soon') {
                <ion-badge
                  color="warning"
                  slot="end"
                  role="status"
                  [attr.aria-label]="'Vence en menos de 30 días'"
                >Vence pronto</ion-badge>
              } @else if (getExpiryStatus(doc) === 'expired') {
                <ion-badge
                  color="danger"
                  slot="end"
                  role="status"
                  [attr.aria-label]="'Documento vencido'"
                >Vencido</ion-badge>
              }
              <ion-icon name="chevron-forward-outline" slot="end" aria-hidden="true"></ion-icon>
            </ion-item>
          }
        </ion-list>
      }

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button
          color="primary"
          aria-label="Añadir documento"
          (click)="onAddDocument()"
        >
          <ion-icon name="add-outline" aria-hidden="true"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  `,
  styles: [`
    .filter-bar {
      padding: 0.5rem 0;
      background: var(--ion-background-color, #fff);
      position: sticky;
      top: 0;
      z-index: 10;
    }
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
    .empty-state.no-results {
      padding: 2rem 1rem;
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
export class DocumentsListPage {
  private readonly homeContext = inject(HomeContextService);
  private readonly documentsService = inject(DocumentsService);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  readonly currentHomeId = computed(() => this.homeContext.activeHome()?.id ?? null);

  readonly allDocuments = signal<Document[]>([]);
  readonly activeFilter = signal<DocType | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Lista filtrada localmente según activeFilter (RF-3, G-S5)
  readonly filteredDocuments = computed(() => {
    const filter = this.activeFilter();
    const docs = this.allDocuments();
    return filter ? docs.filter(d => d.doc_type === filter) : docs;
  });

  constructor() {
    addIcons({
      addOutline,
      chevronForwardOutline,
      documentOutline,
      shieldCheckmarkOutline,
      readerOutline,
      umbrellaOutline,
      attachOutline
    });

    // RF-1: Efecto reactivo — recarga al cambiar hogar activo
    effect(() => {
      const homeId = this.currentHomeId();
      if (homeId) {
        this.loadDocuments(homeId);
      } else {
        this.allDocuments.set([]);
        this.loading.set(false);
      }
    });
  }

  private loadDocuments(homeId: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.documentsService.loadDocuments$(homeId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (docs) => {
        this.allDocuments.set(docs);
        this.loading.set(false);
      },
      error: (err) => {
        this.handleError(err);
        this.loading.set(false);
      }
    });
  }

  onFilterChange(event: CustomEvent): void {
    // RF-3: El filtro se aplica siempre localmente sobre allDocuments (Signal)
    // vía computed(). No se realiza ninguna llamada HTTP adicional al cambiar el filtro.
    const value = event.detail.value as string;
    this.activeFilter.set(value === 'ALL' ? null : (value as DocType));
  }

  async onAddDocument(): Promise<void> {
    const homeId = this.currentHomeId();
    if (!homeId) return;

    const modal = await this.modalCtrl.create({
      component: DocumentUploadModalComponent,
      componentProps: { homeId }
    });
    await modal.present();

    const { data } = await modal.onDidDismiss<{ doc: Document; action: 'created' | 'updated' }>();
    if (data?.action === 'created') {
      this.allDocuments.update(prev => [data.doc, ...prev]);
    }
  }

  getDocTypeIcon(docType: DocType | null): string {
    return docTypeIcon(docType);
  }

  getDocTypeLabel(docType: DocType | null): string {
    return docTypeLabel(docType);
  }

  getExpiryStatus(doc: Document): ExpiryStatus {
    return computeExpiryStatus(doc.warranty_expires);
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
    this.error.set(message);
  }
}
