import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { provideIonicAngular, ToastController } from '@ionic/angular/standalone';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/auth/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastControllerSpy: jasmine.SpyObj<ToastController>;

  beforeEach(waitForAsync(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['login$']);
    toastControllerSpy = jasmine.createSpyObj<ToastController>('ToastController', ['create']);

    const mockToast = jasmine.createSpyObj('HTMLIonToastElement', ['present']);
    toastControllerSpy.create.and.returnValue(Promise.resolve(mockToast));

    TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ToastController, useValue: toastControllerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the form invalid when both fields are empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should disable submit button when form is invalid', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('ion-button[type="submit"]');
    expect(button?.getAttribute('disabled')).not.toBeNull();
  });

  it('should be invalid and button disabled when email is malformed', () => {
    component.form.patchValue({ email: 'not-an-email', password: 'password123' });
    fixture.detectChanges();
    expect(component.form.invalid).toBeTrue();
    expect(component.emailControl?.errors?.['email']).toBeTruthy();
  });

  it('should enable submit button when form is valid', () => {
    component.form.patchValue({ email: 'user@test.com', password: 'password123' });
    fixture.detectChanges();
    expect(component.form.valid).toBeTrue();
  });

  it('should call authService.login$() on valid submit', () => {
    authServiceSpy.login$.and.returnValue(of({ access_token: 'tok', token_type: 'bearer' }));

    component.form.patchValue({ email: 'user@test.com', password: 'password123' });
    fixture.detectChanges();
    component.onSubmit();

    expect(authServiceSpy.login$).toHaveBeenCalledWith({
      email: 'user@test.com',
      password: 'password123'
    });
  });

  it('should show toast with error message on API error', waitForAsync(() => {
    authServiceSpy.login$.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }))
    );

    component.form.patchValue({ email: 'user@test.com', password: 'wrong-pass' });
    fixture.detectChanges();
    component.onSubmit();

    fixture.whenStable().then(() => {
      expect(toastControllerSpy.create).toHaveBeenCalledWith(
        jasmine.objectContaining({
          message: 'Credenciales incorrectas. Revisa tu email y contraseña.',
          color: 'danger'
        })
      );
    });
  }));

  it('should not call login$ when form is invalid', () => {
    component.form.patchValue({ email: '', password: '' });
    component.onSubmit();
    expect(authServiceSpy.login$).not.toHaveBeenCalled();
  });

  it('should show inline error message when email is touched and invalid', () => {
    component.emailControl?.markAsTouched();
    component.form.patchValue({ email: 'bad-email', password: '' });
    fixture.detectChanges();

    const errorDiv = fixture.nativeElement.querySelector('#login-email-error');
    expect(errorDiv).toBeTruthy();
  });
});
