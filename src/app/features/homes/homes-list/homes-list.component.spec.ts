import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HomesManagementPage } from './homes-list.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { AlertController, ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { Home } from '../../../core/home-context/home.model';
import { of } from 'rxjs';
import { provideRouter } from '@angular/router';

const makeHome = (id: string, name: string, userId = 'user-1', role: 'ADMIN' | 'MEMBER' = 'ADMIN'): Home => ({
  id,
  name,
  owner_id: userId,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role
});

describe('HomesManagementPage', () => {
  let fixture: ComponentFixture<HomesManagementPage>;
  let component: HomesManagementPage;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setupWithHomes = async (homes: Home[], currentUserId = 'user-1') => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', [
      'renameHome$', 'deleteHome$', 'createHome$'
    ], {
      homes: signal(homes),
      activeHome: signal(homes[0] ?? null),
      currentUserId: signal(currentUserId)
    });
    homeContextSpy.renameHome$.and.returnValue(of({ ...homes[0], name: 'Renamed' } as Home));
    homeContextSpy.deleteHome$.and.returnValue(of(undefined as unknown as void));
    homeContextSpy.createHome$.and.returnValue(of(homes[0]));

    const alertPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);
    alertCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: alertPresent } as unknown as HTMLIonAlertElement)
    );

    const modalPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create', 'dismiss']);
    modalCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: modalPresent } as unknown as HTMLIonModalElement)
    );

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    await TestBed.configureTestingModule({
      imports: [HomesManagementPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomesManagementPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // CA-16: empty state
  it('should show empty state when homes() is empty', waitForAsync(async () => {
    await setupWithHomes([]);
    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).toBeTruthy();
    const btn = fixture.nativeElement.querySelector('.empty-state ion-button');
    expect(btn.textContent).toContain('Crear tu primer hogar');
  }));

  // CA-16: list shown when homes exist
  it('should show homes list when homes() has items', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setupWithHomes([home]);

    const list = fixture.nativeElement.querySelector('ion-list');
    expect(list).toBeTruthy();
    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).toBeNull();
  }));

  // CA-21: ADMIN controls visible for ADMIN user
  it('should show rename and delete buttons for ADMIN homes', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa', 'user-1', 'ADMIN');
    await setupWithHomes([home], 'user-1');

    const renameBtn = fixture.nativeElement.querySelector('[aria-label="Renombrar Mi Casa"]');
    expect(renameBtn).toBeTruthy();

    const deleteBtn = fixture.nativeElement.querySelector('[aria-label="Eliminar Mi Casa"]');
    expect(deleteBtn).toBeTruthy();
  }));

  // CA-21: ADMIN controls NOT visible for MEMBER user
  it('should not show rename and delete buttons for MEMBER homes', waitForAsync(async () => {
    const h: Home = {
      id: 'h1',
      name: 'Mi Casa',
      owner_id: 'other-user',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      role: 'MEMBER'
    };
    await setupWithHomes([h], 'user-1');

    const renameBtn = fixture.nativeElement.querySelector('[aria-label="Renombrar Mi Casa"]');
    expect(renameBtn).toBeNull();
    const deleteBtn = fixture.nativeElement.querySelector('[aria-label="Eliminar Mi Casa"]');
    expect(deleteBtn).toBeNull();
  }));

  // RF-5: renameHome opens alert
  it('should open alert when rename button is clicked', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa', 'user-1', 'ADMIN');
    await setupWithHomes([home], 'user-1');

    const event = new Event('click');
    spyOn(event, 'stopPropagation');
    await component.renameHome(event, home);

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Renombrar hogar' })
    );
  }));

  // RF-6: delete home opens confirmation alert
  it('should open confirmation alert when delete button is clicked', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa', 'user-1', 'ADMIN');
    await setupWithHomes([home], 'user-1');

    const event = new Event('click');
    spyOn(event, 'stopPropagation');
    await component.confirmDeleteHome(event, home);

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Eliminar hogar' })
    );
  }));

  // RF-3: navigate to members on item click
  it('should navigate to members page when navigateToMembers is called', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setupWithHomes([home]);
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.navigateToMembers('h1');

    expect(router.navigate).toHaveBeenCalledWith(['/app/settings/homes', 'h1', 'members']);
  }));

  // RF-1: opens create modal from empty state
  it('should open create modal when openCreateModal is called', waitForAsync(async () => {
    await setupWithHomes([]);

    await component.openCreateModal();

    expect(modalCtrlSpy.create).toHaveBeenCalled();
  }));
});
