import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner,
  ToastController
} from '@ionic/angular/standalone';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonSpinner
  ],
  templateUrl: './register.component.html'
})
export class RegisterComponent implements AfterViewInit {
  @ViewChild('nameInput', { read: ElementRef }) nameInputRef?: ElementRef;

  readonly loading = signal(false);

  readonly form: FormGroup;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);

  constructor() {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      const el = this.nameInputRef?.nativeElement?.querySelector('input') as HTMLInputElement | null;
      if (el) {
        el.focus();
      }
    }, 150);
  }

  get nameControl() {
    return this.form.get('name');
  }

  get emailControl() {
    return this.form.get('email');
  }

  get passwordControl() {
    return this.form.get('password');
  }

  /** Returns true when the given control has validation errors visible to the user (touched + invalid). */
  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.form.disable();

    const { name, email, password } = this.form.value as {
      name: string;
      email: string;
      password: string;
    };

    this.authService.register$({ name, email, password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.form.enable();
        this.router.navigate(['/app/home']);
      },
      error: async () => {
        this.loading.set(false);
        this.form.enable();
        const toast = await this.toastController.create({
          message: 'No se pudo crear la cuenta. Inténtalo de nuevo.',
          duration: 3000,
          position: 'bottom',
          color: 'danger'
        });
        await toast.present();
      }
    });
  }
}
