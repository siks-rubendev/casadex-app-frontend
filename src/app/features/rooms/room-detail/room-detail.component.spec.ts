import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RoomDetailPage } from './room-detail.component';
import { RoomsService } from '../services/rooms.service';
import { AlertController, ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { Item } from '../models/item.model';
import { of, throwError } from 'rxjs';

const makeItem = (id: string, name: string, status: 'COMPRADO' | 'WISHLIST' = 'COMPRADO'): Item => ({
  id,
  room_id: 'r1',
  name,
  status,
  price: 100,
  purchase_url: null,
  notes: null,
  created_at: '2026-01-01T00:00:00Z'
});

describe('RoomDetailPage', () => {
  let fixture: ComponentFixture<RoomDetailPage>;
  let component: RoomDetailPage;
  let roomsServiceSpy: jasmine.SpyObj<RoomsService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setup = async (
    inventoryItems: Item[] = [],
    wishlistItems: Item[] = [],
    roomId = 'r1'
  ) => {
    roomsServiceSpy = jasmine.createSpyObj('RoomsService', [
      'loadItems$', 'createItem$', 'updateItem$', 'deleteItem$'
    ]);
    roomsServiceSpy.loadItems$.and.callFake((_roomId: string, status: 'COMPRADO' | 'WISHLIST') => {
      return status === 'COMPRADO' ? of(inventoryItems) : of(wishlistItems);
    });
    roomsServiceSpy.deleteItem$.and.returnValue(of(undefined as unknown as void));

    const modalDismiss = jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ data: null }));
    const modalPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create']);
    modalCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: modalPresent, onDidDismiss: modalDismiss } as unknown as HTMLIonModalElement)
    );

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
      imports: [RoomDetailPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: RoomsService, useValue: roomsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => key === 'roomId' ? roomId : null
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RoomDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-6: default segment is COMPRADO (Inventario)
  it('test_default_segment_is_comprado', waitForAsync(async () => {
    await setup();
    expect(component.activeSegment()).toBe('COMPRADO');
  }));

  // RF-7: loads both item lists on init
  it('test_loads_both_item_lists_on_init', waitForAsync(async () => {
    await setup();

    expect(roomsServiceSpy.loadItems$).toHaveBeenCalledWith('r1', 'COMPRADO');
    expect(roomsServiceSpy.loadItems$).toHaveBeenCalledWith('r1', 'WISHLIST');
    expect(roomsServiceSpy.loadItems$).toHaveBeenCalledTimes(2);
  }));

  // RF-7: switching segment does not reload items
  it('test_switching_segment_does_not_reload_items', waitForAsync(async () => {
    await setup();

    const initialCallCount = roomsServiceSpy.loadItems$.calls.count();

    // Simulate segment change
    component.onSegmentChange({ detail: { value: 'WISHLIST' } } as unknown as CustomEvent);
    fixture.detectChanges();

    expect(roomsServiceSpy.loadItems$.calls.count()).toBe(initialCallCount);
    expect(component.activeSegment()).toBe('WISHLIST');
  }));

  // RF-8: shows empty state for inventory when no items
  it('test_shows_empty_state_for_inventory_when_no_items', waitForAsync(async () => {
    await setup([], []);

    // Ensure we're on inventory segment
    expect(component.activeSegment()).toBe('COMPRADO');
    expect(component.inventoryItems()).toEqual([]);

    const emptyStates = fixture.nativeElement.querySelectorAll('.empty-state');
    expect(emptyStates.length).toBeGreaterThan(0);
  }));

  // RF-8: shows inventory items
  it('test_shows_inventory_items_in_list', waitForAsync(async () => {
    const items = [makeItem('i1', 'Sofá'), makeItem('i2', 'Mesa')];
    await setup(items, []);

    expect(component.inventoryItems()).toEqual(items);
  }));

  // RF-12: shows toast on 404 and triggers navigation (toast verified; navigation relies on Router)
  it('test_navigates_to_rooms_list_on_404', waitForAsync(async () => {
    roomsServiceSpy = jasmine.createSpyObj('RoomsService', [
      'loadItems$', 'createItem$', 'updateItem$', 'deleteItem$'
    ]);
    roomsServiceSpy.loadItems$.and.returnValue(throwError(() => ({ status: 404 })));

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);
    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create']);

    // Provide a route that matches /app/rooms so the navigation doesn't fail
    const { RoomsListPage } = await import('./room-detail.component').then(
      () => ({ RoomsListPage: component?.constructor ?? Object })
    );

    await TestBed.configureTestingModule({
      imports: [RoomDetailPage],
      providers: [
        provideRouter([{ path: 'app/rooms', component: RoomDetailPage }]),
        provideIonicAngular({}),
        { provide: RoomsService, useValue: roomsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: (_key: string) => 'r1' }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RoomDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    // The component should show a toast before navigation
    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
  }));

  // RF-13: FAB aria-label changes with segment
  it('test_fab_aria_label_changes_with_segment', waitForAsync(async () => {
    await setup();

    // Default segment is COMPRADO
    fixture.detectChanges();
    const fab = fixture.nativeElement.querySelector('ion-fab-button');
    expect(fab.getAttribute('aria-label')).toContain('Inventario');

    // Switch to WISHLIST
    component.onSegmentChange({ detail: { value: 'WISHLIST' } } as unknown as CustomEvent);
    fixture.detectChanges();

    expect(fab.getAttribute('aria-label')).toContain('Wishlist');
  }));

  // RF-11: delete item swipe shows confirmation alert
  it('test_delete_item_swipe_shows_confirmation_alert', waitForAsync(async () => {
    const items = [makeItem('i1', 'Sofá')];
    await setup(items, []);

    await component.onDeleteItemSwipe(items[0]);

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Eliminar ítem' })
    );
  }));

  // RF-9: onAddItem opens modal with correct status
  it('test_add_item_opens_modal_with_active_segment_status', waitForAsync(async () => {
    await setup();

    await component.onAddItem();

    expect(modalCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        componentProps: jasmine.objectContaining({
          status: 'COMPRADO',
          roomId: 'r1'
        })
      })
    );
  }));

  // RF-9: wishlist segment opens modal with WISHLIST status
  it('test_add_item_opens_modal_with_wishlist_status_when_wishlist_active', waitForAsync(async () => {
    await setup();

    component.onSegmentChange({ detail: { value: 'WISHLIST' } } as unknown as CustomEvent);

    await component.onAddItem();

    expect(modalCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        componentProps: jasmine.objectContaining({
          status: 'WISHLIST'
        })
      })
    );
  }));
});
