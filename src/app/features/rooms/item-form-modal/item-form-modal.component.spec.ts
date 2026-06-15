import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemFormModalComponent } from './item-form-modal.component';
import { RoomsService } from '../services/rooms.service';
import { AlertController, ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { Item } from '../models/item.model';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';

const makeItem = (): Item => ({
  id: 'i1',
  room_id: 'r1',
  name: 'Sofá esquinero',
  status: 'COMPRADO',
  price: 1200,
  purchase_url: 'https://elcorteingles.es/sofa',
  notes: 'Comprado en oferta',
  created_at: '2026-01-01T00:00:00Z'
});

describe('ItemFormModalComponent', () => {
  let fixture: ComponentFixture<ItemFormModalComponent>;
  let component: ItemFormModalComponent;
  let roomsServiceSpy: jasmine.SpyObj<RoomsService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setup = async (item?: Item) => {
    roomsServiceSpy = jasmine.createSpyObj('RoomsService', [
      'createItem$', 'updateItem$', 'deleteItem$'
    ]);
    roomsServiceSpy.createItem$.and.returnValue(of(makeItem()));
    roomsServiceSpy.updateItem$.and.returnValue(of(makeItem()));
    roomsServiceSpy.deleteItem$.and.returnValue(of(undefined as unknown as void));

    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['dismiss', 'create']);
    modalCtrlSpy.dismiss.and.returnValue(Promise.resolve(true));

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
      imports: [ItemFormModalComponent],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: RoomsService, useValue: roomsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ItemFormModalComponent);
    component = fixture.componentInstance;
    component.roomId = 'r1';
    component.status = 'COMPRADO';
    if (item) {
      component.item = item;
    }
    fixture.detectChanges();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-9: submit disabled when name empty
  it('test_submit_disabled_when_name_empty', waitForAsync(async () => {
    await setup();

    component.form.controls['name'].setValue('');
    component.form.controls['name'].markAsTouched();
    fixture.detectChanges();

    expect(component.form.invalid).toBeTrue();
    expect(component.nameInvalid).toBeTrue();
  }));

  // RF-9: URL validation rejects non-https
  it('test_url_validation_rejects_non_https', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue('ftp://algo.com');
    component.form.controls['purchase_url'].markAsTouched();
    fixture.detectChanges();

    expect(component.form.controls['purchase_url'].invalid).toBeTrue();
    expect(component.urlInvalid).toBeTrue();
  }));

  // RF-9: URL validation rejects javascript scheme
  it('test_url_validation_rejects_javascript_scheme', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue('javascript:alert(1)');
    component.form.controls['purchase_url'].markAsTouched();

    expect(component.form.controls['purchase_url'].invalid).toBeTrue();
  }));

  // RF-9: URL validation accepts https
  it('test_url_validation_accepts_https', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue('https://example.com');
    component.form.controls['purchase_url'].markAsTouched();

    expect(component.form.controls['purchase_url'].valid).toBeTrue();
  }));

  // RF-9: URL validation accepts http
  it('test_url_validation_accepts_http', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue('http://example.com');
    component.form.controls['purchase_url'].markAsTouched();

    expect(component.form.controls['purchase_url'].valid).toBeTrue();
  }));

  // RF-10: form prefilled in edit mode
  it('test_form_prefilled_in_edit_mode', waitForAsync(async () => {
    const item = makeItem();
    await setup(item);

    expect(component.form.controls['name'].value).toBe(item.name);
    expect(component.form.controls['price'].value).toBe(item.price);
    expect(component.form.controls['purchase_url'].value).toBe(item.purchase_url);
    expect(component.form.controls['notes'].value).toBe(item.notes);
  }));

  // RF-11: delete button visible in edit mode only
  it('test_delete_button_visible_in_edit_mode_only', waitForAsync(async () => {
    // Without item
    await setup();
    const deleteSection = fixture.nativeElement.querySelector('.delete-section');
    expect(deleteSection).toBeNull();
    TestBed.resetTestingModule();

    // With item
    await setup(makeItem());
    fixture.detectChanges();
    const deleteSectionEdit = fixture.nativeElement.querySelector('.delete-section');
    expect(deleteSectionEdit).toBeTruthy();
  }));

  // RF-11: delete shows confirmation alert
  it('test_delete_shows_confirmation_alert', waitForAsync(async () => {
    const item = makeItem();
    await setup(item);

    await component.onDelete();

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Eliminar ítem' })
    );
  }));

  // RF-13: error messages have role="alert"
  it('test_error_messages_have_role_alert', waitForAsync(async () => {
    await setup();

    component.form.controls['name'].setValue('');
    component.form.controls['name'].markAsTouched();
    component.form.controls['purchase_url'].setValue('not-a-url');
    component.form.controls['purchase_url'].markAsTouched();
    fixture.detectChanges();

    const errorParagraphs = fixture.nativeElement.querySelectorAll('p[role="alert"]');
    expect(errorParagraphs.length).toBeGreaterThan(0);
  }));

  // RF-9: submit calls createItem in create mode
  it('test_submit_calls_create_item_in_create_mode', waitForAsync(async () => {
    await setup();

    component.form.controls['name'].setValue('Nuevo ítem');
    fixture.detectChanges();

    component.onSubmit();
    await fixture.whenStable();

    expect(roomsServiceSpy.createItem$).toHaveBeenCalledWith('r1', jasmine.objectContaining({
      name: 'Nuevo ítem',
      status: 'COMPRADO'
    }));
  }));

  // RF-10: submit calls updateItem in edit mode
  it('test_submit_calls_update_item_in_edit_mode', waitForAsync(async () => {
    const item = makeItem();
    await setup(item);

    component.form.controls['name'].setValue('Sofá actualizado');
    fixture.detectChanges();

    component.onSubmit();
    await fixture.whenStable();

    expect(roomsServiceSpy.updateItem$).toHaveBeenCalledWith('i1', jasmine.objectContaining({
      name: 'Sofá actualizado'
    }));
  }));

  // RF-12: shows toast on error
  it('test_shows_toast_on_save_error', waitForAsync(async () => {
    await setup();

    roomsServiceSpy.createItem$.and.returnValue(throwError(() => ({ status: 500 })));

    component.form.controls['name'].setValue('Nuevo ítem');
    component.onSubmit();
    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
  }));

  // Security CA-23: null URL is allowed (optional field)
  it('test_null_purchase_url_is_valid', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue(null);

    expect(component.form.controls['purchase_url'].valid).toBeTrue();
  }));

  // Security CA-23: empty string URL is valid (optional)
  it('test_empty_purchase_url_is_valid', waitForAsync(async () => {
    await setup();

    component.form.controls['purchase_url'].setValue('');

    expect(component.form.controls['purchase_url'].valid).toBeTrue();
  }));
});
