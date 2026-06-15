import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { CreateHomeModalComponent } from './create-home-modal.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { of, throwError } from 'rxjs';
import { Home } from '../../../core/home-context/home.model';
import { signal } from '@angular/core';

const makeHome = (id: string, name: string): Home => ({
  id,
  name,
  owner_id: 'owner-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role: 'ADMIN'
});

describe('CreateHomeModalComponent', () => {
  let fixture: ComponentFixture<CreateHomeModalComponent>;
  let component: CreateHomeModalComponent;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  beforeEach(async () => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', ['createHome$'], {
      homes: signal([]),
      activeHome: signal(null),
      currentUserId: signal(null)
    });
    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['dismiss']);
    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    await TestBed.configureTestingModule({
      imports: [CreateHomeModalComponent, ReactiveFormsModule],
      providers: [
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateHomeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // CA-17: form validation
  describe('form validation', () => {
    it('should have invalid form on init (empty name)', () => {
      expect(component.form.invalid).toBeTrue();
    });

    it('should be valid when name has between 1 and 50 chars', () => {
      component.nameControl.setValue('Mi Casa');
      expect(component.form.valid).toBeTrue();
    });

    it('should be invalid when name exceeds 50 characters', () => {
      component.nameControl.setValue('A'.repeat(51));
      expect(component.nameControl.hasError('maxlength')).toBeTrue();
    });

    it('should be invalid when name is empty', () => {
      component.nameControl.setValue('');
      component.nameControl.markAsTouched();
      expect(component.nameControl.hasError('required')).toBeTrue();
    });
  });

  // CA-17: button disabled state
  it('should not call createHome$ if form is invalid', () => {
    component.nameControl.setValue('');
    component.submit();
    expect(homeContextSpy.createHome$).not.toHaveBeenCalled();
  });

  // RF-1: create home success
  it('should call createHome$ with trimmed name and dismiss modal on success', () => {
    const newHome = makeHome('h1', 'Mi Casa');
    homeContextSpy.createHome$.and.returnValue(of(newHome));

    component.nameControl.setValue('  Mi Casa  ');
    component.submit();

    expect(homeContextSpy.createHome$).toHaveBeenCalledWith('Mi Casa');
    expect(modalCtrlSpy.dismiss).toHaveBeenCalledWith(newHome, 'created');
  });

  // RF-10: error handling
  it('should show toast and re-enable form on createHome$ error', fakeAsync(() => {
    homeContextSpy.createHome$.and.returnValue(throwError(() => ({ status: 500 })));

    component.nameControl.setValue('Mi Casa');
    component.submit();
    tick();

    expect(toastCtrlSpy.create).toHaveBeenCalled();
    expect(component.form.enabled).toBeTrue();
    expect(component.isLoading()).toBeFalse();
  }));

  it('should dismiss modal with cancel when dismiss() is called', () => {
    component.dismiss();
    expect(modalCtrlSpy.dismiss).toHaveBeenCalledWith(null, 'cancel');
  });
});
