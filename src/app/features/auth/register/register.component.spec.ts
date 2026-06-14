import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { provideIonicAngular, ToastController } from '@ionic/angular/standalone';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../../core/auth/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastControllerSpy: jasmine.SpyObj<ToastController>;

  beforeEach(waitForAsync(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['register$']);
    toastControllerSpy = jasmine.createSpyObj<ToastController>('ToastController', ['create']);

    const mockToast = jasmine.createSpyObj('HTMLIonToastElement', ['present']);
    toastControllerSpy.create.and.returnValue(Promise.resolve(mockToast));

    TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ToastController, useValue: toastControllerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be invalid when all fields are empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should be invalid when password has less than 8 characters', () => {
    component.form.patchValue({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'short'
    });
    fixture.detectChanges();
    expect(component.form.invalid).toBeTrue();
    expect(component.passwordControl?.errors?.['minlength']).toBeTruthy();
  });

  it('should have button disabled when password is too short', () => {
    component.form.patchValue({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'short'
    });
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('ion-button[type="submit"]');
    expect(button?.getAttribute('disabled')).not.toBeNull();
  });

  it('should be valid when all fields are correctly filled', () => {
    component.form.patchValue({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'validpassword'
    });
    fixture.detectChanges();
    expect(component.form.valid).toBeTrue();
  });

  it('should call authService.register$() on valid submit', () => {
    const mockUser = {
      id: 'user-1',
      email: 'john@test.com',
      name: 'John Doe',
      created_at: '2026-01-01T00:00:00Z'
    };
    authServiceSpy.register$.and.returnValue(of(mockUser));

    component.form.patchValue({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'validpassword'
    });
    fixture.detectChanges();
    component.onSubmit();

    expect(authServiceSpy.register$).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'validpassword'
    });
  });

  it('should show toast on API error', waitForAsync(() => {
    authServiceSpy.register$.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, statusText: 'Conflict' }))
    );

    component.form.patchValue({
      name: 'Existing User',
      email: 'existing@test.com',
      password: 'password123'
    });
    fixture.detectChanges();
    component.onSubmit();

    fixture.whenStable().then(() => {
      expect(toastControllerSpy.create).toHaveBeenCalledWith(
        jasmine.objectContaining({
          message: 'No se pudo crear la cuenta. Inténtalo de nuevo.',
          color: 'danger'
        })
      );
    });
  }));

  it('should not call register$ when form is invalid', () => {
    component.form.patchValue({ name: '', email: '', password: '' });
    component.onSubmit();
    expect(authServiceSpy.register$).not.toHaveBeenCalled();
  });

  it('should show inline password error when password is too short and touched', () => {
    component.passwordControl?.markAsTouched();
    component.form.patchValue({ name: 'User', email: 'user@test.com', password: 'short' });
    fixture.detectChanges();

    const errorDiv = fixture.nativeElement.querySelector('#register-password-error');
    expect(errorDiv).toBeTruthy();
  });
});
