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
import { HomeContextService } from '../../../core/home-context/home-context.service';

@Component({
  selector: 'app-login',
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
  templateUrl: './login.component.html'
})
export class LoginComponent implements AfterViewInit {
  @ViewChild('emailInput', { read: ElementRef }) emailInputRef?: ElementRef;

  readonly loading = signal(false);

  readonly form: FormGroup;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly homeCtx = inject(HomeContextService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);

  constructor() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngAfterViewInit(): void {
    // Focus on first input after view initializes
    setTimeout(() => {
      const el = this.emailInputRef?.nativeElement?.querySelector('input') as HTMLInputElement | null;
      if (el) {
        el.focus();
      }
    }, 150);
  }

  get emailControl() {
    return this.form.get('email');
  }

  get passwordControl() {
    return this.form.get('password');
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.form.disable();

    const { email, password } = this.form.value as { email: string; password: string };

    this.homeCtx.clearState();
    this.authService.login$({ email, password }).subscribe({
      next: () => {
        this.homeCtx.loadHomes().then(() => {
          this.loading.set(false);
          this.form.enable();
          this.router.navigate(['/app/home']);
        });
      },
      error: async () => {
        this.loading.set(false);
        this.form.enable();
        const toast = await this.toastController.create({
          message: 'Credenciales incorrectas. Revisa tu email y contraseña.',
          duration: 3000,
          position: 'bottom',
          color: 'danger'
        });
        await toast.present();
      }
    });
  }
}
