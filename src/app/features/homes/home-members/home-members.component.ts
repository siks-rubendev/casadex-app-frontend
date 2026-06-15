import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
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
  IonInput,
  IonSpinner,
  IonAvatar,
  AlertController,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeCircleOutline } from 'ionicons/icons';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { Home, HomeMember } from '../../../core/home-context/home.model';
import { environment } from '../../../../environments/environment';

/** Shape returned by GET /homes/{id} — no role field */
interface HomeDetailResponse {
  id: string;
  name: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-home-members',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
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
    IonInput,
    IonSpinner,
    IonAvatar
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/app/settings/homes"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ home()?.name ?? 'Miembros' }} — Miembros</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (isLoading()) {
        <div class="loading-state" role="status" aria-label="Cargando miembros...">
          <ion-spinner name="crescent" aria-hidden="true"></ion-spinner>
        </div>
      } @else if (home()) {
        <!-- Members list -->
        <h3 class="section-title">MIEMBROS</h3>
        <ion-list role="list">
          @for (member of members(); track member.user_id) {
            <ion-item role="listitem">
              <ion-avatar slot="start" aria-hidden="true">
                <div class="avatar-initial">{{ member.user.email[0].toUpperCase() }}</div>
              </ion-avatar>
              <ion-label>
                <h2>{{ member.user.email }}</h2>
                @if (member.user.name) {
                  <p>{{ member.user.name }}</p>
                }
              </ion-label>
              <ion-badge
                slot="end"
              >
                {{ member.role === 'ADMIN' ? 'Admin' : 'Miembro' }}
              </ion-badge>
              @if (isCurrentUserAdmin() && member.user_id !== currentUserId()) {
                <ion-button
                  fill="clear"
                  color="danger"
                  slot="end"
                  (click)="confirmRemoveMember(member)"
                  [attr.aria-label]="'Expulsar a ' + member.user.email"
                >
                  <ion-icon name="close-circle-outline" slot="icon-only"></ion-icon>
                </ion-button>
              }
            </ion-item>
          }
        </ion-list>

        <!-- Invite section — only for ADMIN -->
        @if (isCurrentUserAdmin()) {
          <div class="invite-section">
            <h3 class="section-title">INVITAR MIEMBRO</h3>
            <ion-item>
              <ion-input
                type="email"
                [(ngModel)]="inviteEmail"
                placeholder="Email del nuevo miembro"
                aria-label="Email del nuevo miembro"
              ></ion-input>
              <ion-button
                slot="end"
                fill="solid"
                color="primary"
                (click)="inviteMember()"
                [disabled]="!inviteEmail || isInviting()"
                aria-label="Invitar miembro"
              >
                @if (isInviting()) {
                  <ion-spinner name="crescent" slot="start"></ion-spinner>
                }
                Invitar
              </ion-button>
            </ion-item>
          </div>
        }

        <!-- Leave home button — only for MEMBER (not ADMIN) -->
        @if (!isCurrentUserAdmin()) {
          <div class="leave-section">
            <ion-button
              expand="block"
              fill="outline"
              color="danger"
              (click)="confirmLeaveHome()"
            >
              Salir del hogar
            </ion-button>
          </div>
        }
      }
    </ion-content>
  `,
  styles: [`
    .loading-state {
      display: flex;
      justify-content: center;
      padding: 3rem;
    }
    .section-title {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--color-on-surface-variant);
      padding: 1rem 0 0.25rem;
    }
    .avatar-initial {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-secondary);
      color: white;
      font-weight: 600;
      font-size: 1rem;
      border-radius: 50%;
    }
    .invite-section {
      margin-top: 1rem;
    }
    .leave-section {
      margin-top: 2rem;
    }
  `]
})
export class HomeMembersComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly homeContext = inject(HomeContextService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  protected readonly home = signal<HomeDetailResponse | null>(null);
  protected readonly members = signal<HomeMember[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isInviting = signal(false);
  inviteEmail = '';

  protected readonly currentUserId = this.homeContext.currentUserId;

  constructor() {
    addIcons({ closeCircleOutline });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/app/settings/homes']);
      return;
    }
    this.loadHomeAndMembers(id);
  }

  protected isCurrentUserAdmin(): boolean {
    const userId = this.currentUserId();
    if (!userId) return false;
    const member = this.members().find(m => m.user_id === userId);
    return member?.role === 'ADMIN';
  }

  private loadHomeAndMembers(id: string): void {
    this.isLoading.set(true);
    forkJoin({
      home: this.http.get<HomeDetailResponse>(`${environment.apiUrl}/homes/${id}`),
      members: this.http.get<HomeMember[]>(`${environment.apiUrl}/homes/${id}/members`)
    }).subscribe({
      next: ({ home, members }) => {
        this.home.set(home);
        this.members.set(members);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err?.status === 404) {
          this.showToast('El hogar no existe o fue eliminado.', 'danger');
        } else if (err?.status === 403) {
          this.showToast('No tienes permiso para realizar esta acción.', 'danger');
        } else {
          this.showToast('No se pudo cargar el hogar.', 'danger');
        }
        this.router.navigate(['/app/settings/homes']);
      }
    });
  }

  async inviteMember(): Promise<void> {
    const h = this.home();
    if (!h || !this.inviteEmail) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.inviteEmail)) {
      this.showToast('Introduce un email válido.', 'warning');
      return;
    }

    this.isInviting.set(true);
    this.homeContext.inviteMember$(h.id, this.inviteEmail).subscribe({
      next: (member) => {
        this.isInviting.set(false);
        this.members.update(ms => [...ms, member]);
        this.inviteEmail = '';
      },
      error: (err) => {
        this.isInviting.set(false);
        if (err?.status === 409) {
          this.showToast('Este usuario ya es miembro del hogar.', 'warning');
        } else if (err?.status === 404) {
          this.showToast('No se encontró ningún usuario con ese email.', 'warning');
        } else if (err?.status === 403) {
          this.showToast('No tienes permiso para realizar esta acción.', 'danger');
        } else {
          this.showToast('No se pudo invitar al miembro.', 'danger');
        }
      }
    });
  }

  async confirmRemoveMember(member: HomeMember): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Expulsar miembro',
      message: `¿Estás seguro de que quieres expulsar a ${member.user.email} del hogar?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Expulsar',
          role: 'destructive',
          handler: () => {
            const h = this.home();
            if (!h) return;
            this.homeContext.removeMember$(h.id, member.user_id).subscribe({
              next: () => {
                this.members.update(ms => ms.filter(m => m.user_id !== member.user_id));
              },
              error: (err) => {
                if (err?.status === 403) {
                  this.showToast('No tienes permiso para realizar esta acción.', 'danger');
                } else if (err?.status === 404) {
                  this.showToast('El hogar no existe o fue eliminado.', 'danger');
                  this.router.navigate(['/app/settings/homes']);
                } else {
                  this.showToast('No se pudo expulsar al miembro.', 'danger');
                }
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async confirmLeaveHome(): Promise<void> {
    const h = this.home();
    if (!h) return;

    const alert = await this.alertCtrl.create({
      header: 'Salir del hogar',
      message: `¿Estás seguro de que quieres salir de "${h.name}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'destructive',
          handler: () => {
            this.homeContext.leaveHome$(h.id).subscribe({
              next: () => {
                this.router.navigate(['/app/settings/homes']);
              },
              error: (err) => {
                if (err?.status === 403) {
                  this.showToast('Eres el único administrador. Asigna otro administrador antes de salir.', 'warning');
                } else if (err?.status === 404) {
                  this.showToast('El hogar no existe o fue eliminado.', 'danger');
                  this.router.navigate(['/app/settings/homes']);
                } else {
                  this.showToast('No se pudo salir del hogar.', 'danger');
                }
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }

  private async showToast(message: string, color: string = 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
