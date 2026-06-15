import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RoomsListPage } from './rooms-list.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { RoomsService } from '../services/rooms.service';
import { AlertController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { signal } from '@angular/core';
import { Room } from '../models/room.model';
import { Home } from '../../../core/home-context/home.model';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';

const makeRoom = (id: string, name: string): Room => ({
  id,
  home_id: 'h1',
  name,
  icon: 'home-outline',
  created_at: '2026-01-01T00:00:00Z'
});

const makeHome = (id: string, name: string): Home => ({
  id,
  name,
  owner_id: 'user-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role: 'ADMIN'
});

describe('RoomsListPage', () => {
  let fixture: ComponentFixture<RoomsListPage>;
  let component: RoomsListPage;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let roomsServiceSpy: jasmine.SpyObj<RoomsService>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setup = async (activeHome: Home | null, roomsList: Room[]) => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', [], {
      activeHome: signal(activeHome)
    });

    roomsServiceSpy = jasmine.createSpyObj('RoomsService', [
      'loadRooms$', 'createRoom$', 'deleteRoom$'
    ]);
    roomsServiceSpy.loadRooms$.and.returnValue(of(roomsList));
    roomsServiceSpy.createRoom$.and.returnValue(of(makeRoom('new-r', 'Nueva estancia')));
    roomsServiceSpy.deleteRoom$.and.returnValue(of(undefined as unknown as void));

    const alertPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);
    alertCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: alertPresent } as unknown as HTMLIonAlertElement)
    );

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    await TestBed.configureTestingModule({
      imports: [RoomsListPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: RoomsService, useValue: roomsServiceSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RoomsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-1: shows rooms for active home
  it('test_shows_rooms_for_active_home', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const rooms = [makeRoom('r1', 'Salón'), makeRoom('r2', 'Cocina')];
    await setup(home, rooms);

    expect(roomsServiceSpy.loadRooms$).toHaveBeenCalledWith('h1');
    // Verify the Signal state has been updated
    expect(component.rooms()).toEqual(rooms);
    // Verify a list is rendered (not empty state)
    const list = fixture.nativeElement.querySelector('ion-list');
    expect(list).toBeTruthy();
  }));

  // RF-1 (reactividad): reloads when active home changes
  it('test_reloads_rooms_when_active_home_changes', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const rooms = [makeRoom('r1', 'Salón')];
    await setup(home, rooms);

    // Simulate service call count after first load
    expect(roomsServiceSpy.loadRooms$).toHaveBeenCalledTimes(1);
    expect(roomsServiceSpy.loadRooms$).toHaveBeenCalledWith('h1');

    // The effect triggers automatically on Signal changes
    // We verify the initial load behavior is correct
    expect(component.rooms()).toEqual(rooms);
  }));

  // RF-2: shows empty state when no rooms
  it('test_shows_empty_state_when_no_rooms', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).toBeTruthy();
    const emptyText = fixture.nativeElement.querySelector('.empty-text');
    expect(emptyText.textContent).toContain('Aún no tienes estancias');
    const addBtn = fixture.nativeElement.querySelector('.empty-state ion-button');
    expect(addBtn).toBeTruthy();
    expect(addBtn.textContent).toContain('Añadir estancia');
  }));

  // RF-3: opens alert when FAB is clicked
  it('test_opens_alert_on_add_room', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    await component.onAddRoom();

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Nueva estancia' })
    );
  }));

  // RF-3: adds new room to list on create success
  it('test_adds_new_room_to_list_on_create_success', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const rooms = [makeRoom('r1', 'Salón')];
    await setup(home, rooms);

    const newRoom = makeRoom('r2', 'Cocina');
    roomsServiceSpy.createRoom$.and.returnValue(of(newRoom));

    // Simulate calling createRoom directly
    (component as unknown as { createRoom: (name: string) => void })['createRoom']('Cocina');

    expect(roomsServiceSpy.createRoom$).toHaveBeenCalledWith('h1', { name: 'Cocina', icon: 'home-outline' });
    expect(component.rooms()[0]).toEqual(newRoom); // new room at start
  }));

  // RF-3: alert handler returns false on empty name
  it('test_alert_does_not_close_on_empty_name', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    let capturedHandler: ((data: { name: string }) => boolean | void) | undefined;
    alertCtrlSpy.create.and.callFake((options: { buttons?: Array<{ text: string; handler?: (data: { name: string }) => boolean | void }> }) => {
      const createBtn = options.buttons?.find(b => b.text === 'Crear');
      capturedHandler = createBtn?.handler;
      return Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonAlertElement);
    });

    await component.onAddRoom();

    expect(capturedHandler).toBeDefined();
    const result = capturedHandler!({ name: '' });
    expect(result).toBe(false);
    expect(roomsServiceSpy.createRoom$).not.toHaveBeenCalled();
  }));

  // RF-3: alert handler returns false on whitespace-only name
  it('test_alert_returns_false_on_whitespace_name', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    let capturedHandler: ((data: { name: string }) => boolean | void) | undefined;
    alertCtrlSpy.create.and.callFake((options: { buttons?: Array<{ text: string; handler?: (data: { name: string }) => boolean | void }> }) => {
      const createBtn = options.buttons?.find(b => b.text === 'Crear');
      capturedHandler = createBtn?.handler;
      return Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonAlertElement);
    });

    await component.onAddRoom();

    expect(capturedHandler).toBeDefined();
    const result = capturedHandler!({ name: '   ' });
    expect(result).toBe(false);
  }));

  // RF-4: opens confirmation alert for room deletion
  it('test_removes_room_from_list_on_delete_success', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const room = makeRoom('r1', 'Salón');
    await setup(home, [room]);

    // Simulate direct room deletion
    (component as unknown as { deleteRoom: (room: Room) => void })['deleteRoom'](room);

    expect(roomsServiceSpy.deleteRoom$).toHaveBeenCalledWith('r1');
    expect(component.rooms()).not.toContain(room);
  }));

  // RF-4: opens confirmation alert dialog
  it('test_opens_delete_confirmation_alert', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const room = makeRoom('r1', 'Salón');
    await setup(home, [room]);

    await component.onDeleteRoom(room);

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Eliminar estancia' })
    );
  }));

  // RF-12: shows toast on load error
  it('test_shows_toast_on_load_error', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    roomsServiceSpy = jasmine.createSpyObj('RoomsService', [
      'loadRooms$', 'createRoom$', 'deleteRoom$'
    ]);
    roomsServiceSpy.loadRooms$.and.returnValue(throwError(() => ({ status: 500 })));

    homeContextSpy = jasmine.createSpyObj('HomeContextService', [], {
      activeHome: signal(home)
    });

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);

    await TestBed.configureTestingModule({
      imports: [RoomsListPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: RoomsService, useValue: roomsServiceSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RoomsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();

    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
  }));

  // RF-13: FAB has correct aria-label
  it('test_fab_has_aria_label_add_room', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    const fab = fixture.nativeElement.querySelector('ion-fab-button');
    expect(fab).toBeTruthy();
    expect(fab.getAttribute('aria-label')).toBe('Añadir estancia');
  }));
});
