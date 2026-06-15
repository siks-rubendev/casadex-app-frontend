import { Component, OnInit, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonFooter,
  IonInput,
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  ModalController,
  ToastController
} from '@ionic/angular/standalone';
import { HomeContextService } from '../../../core/home-context/home-context.service';

@Component({
  selector: 'app-create-home-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonFooter,
    IonInput,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Nuevo hogar</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()" aria-label="Cerrar">
            <span aria-hidden="true">&#x2715;</span>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <ion-item [class.ion-invalid]="nameControl.invalid && nameControl.touched">
          <ion-label position="stacked">Nombre del hogar</ion-label>
          <ion-input
            #nameInput
            formControlName="name"
            type="text"
            autocomplete="off"
            aria-label="Nombre del hogar"
            placeholder="Mi Casa"
            maxlength="50"
            [attr.aria-invalid]="nameControl.invalid && nameControl.touched"
            [attr.aria-describedby]="nameControl.invalid && nameControl.touched ? 'name-error' : null"
          ></ion-input>
        </ion-item>
        <div id="name-error" aria-live="polite">
          @if (nameControl.hasError('required') && nameControl.touched) {
            <ion-note color="danger" class="ion-padding-start">
              El nombre del hogar es obligatorio.
            </ion-note>
          }
          @if (nameControl.hasError('maxlength') && nameControl.touched) {
            <ion-note color="danger" class="ion-padding-start">
              Máximo 50 caracteres.
            </ion-note>
          }
        </div>
      </form>
    </ion-content>

    <ion-footer>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button fill="clear" (click)="dismiss()">Cancelar</ion-button>
        </ion-buttons>
        <ion-buttons slot="end">
          <ion-button
            fill="solid"
            color="primary"
            [disabled]="form.invalid || isLoading()"
            (click)="submit()"
          >
            @if (isLoading()) {
              <ion-spinner name="crescent" slot="start" aria-label="Creando hogar..."></ion-spinner>
            }
            Crear
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-footer>
  `
})
export class CreateHomeModalComponent implements OnInit {
  @ViewChild('nameInput', { read: ElementRef }) nameInputRef?: ElementRef;

  private readonly fb = inject(FormBuilder);
  private readonly homeContext = inject(HomeContextService);
  private readonly modalCtrl = inject(ModalController);
  private readonly toastCtrl = inject(ToastController);

  readonly isLoading = signal(false);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(50)]]
  });

  get nameControl() {
    return this.form.controls.name;
  }

  ngOnInit(): void {
    // Focus the input after the modal animation completes
    setTimeout(() => {
      const el = this.nameInputRef?.nativeElement?.querySelector('input');
      el?.focus();
    }, 300);
  }

  submit(): void {
    if (this.form.invalid || this.isLoading()) return;
    this.isLoading.set(true);
    this.form.disable();

    this.homeContext.createHome$(this.nameControl.value!.trim()).subscribe({
      next: (home) => {
        this.isLoading.set(false);
        this.modalCtrl.dismiss(home, 'created');
      },
      error: () => {
        this.isLoading.set(false);
        this.form.enable();
        this.showErrorToast();
      }
    });
  }

  dismiss(): void {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  private async showErrorToast(): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: 'No se pudo crear el hogar. Inténtalo de nuevo.',
      duration: 3000,
      color: 'danger',
      position: 'bottom'
    });
    await toast.present();
  }
}
