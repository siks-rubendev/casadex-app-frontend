import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DocumentUploadModalComponent } from './document-upload-modal.component';
import { DocumentsService } from '../services/documents.service';
import { ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { Document } from '../models/document.model';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';

const makeDoc = (id = 'd1'): Document => ({
  id,
  home_id: 'h1',
  item_id: null,
  name: 'Garantía lavadora Samsung',
  doc_type: 'GARANTIA',
  warranty_expires: '2026-07-15',
  created_at: '2026-01-01T00:00:00Z'
});

describe('DocumentUploadModalComponent', () => {
  let fixture: ComponentFixture<DocumentUploadModalComponent>;
  let component: DocumentUploadModalComponent;
  let documentsServiceSpy: jasmine.SpyObj<DocumentsService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setup = async (doc?: Document, homeId = 'h1') => {
    documentsServiceSpy = jasmine.createSpyObj('DocumentsService', [
      'createDocument$', 'updateDocument$'
    ]);
    documentsServiceSpy.createDocument$.and.returnValue(of(makeDoc()));
    documentsServiceSpy.updateDocument$.and.returnValue(of(makeDoc()));

    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['dismiss']);
    modalCtrlSpy.dismiss.and.returnValue(Promise.resolve(true));

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    await TestBed.configureTestingModule({
      imports: [DocumentUploadModalComponent],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: DocumentsService, useValue: documentsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentUploadModalComponent);
    component = fixture.componentInstance;
    component.homeId = homeId;
    if (doc) {
      component.doc = doc;
    }
    fixture.detectChanges();
    await fixture.whenStable();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-5: rejects disallowed extension
  it('test_file_type_validation_rejects_disallowed_extension', waitForAsync(async () => {
    await setup();

    const file = new File(['content'], 'malware.exe', { type: 'application/octet-stream' });
    const event = { target: { files: [file] } } as unknown as Event;
    component.onFileChange(event);

    expect(component.fileError()).toBeTruthy();
    expect(component.fileError()).toContain('Tipo de archivo no permitido');
    expect(component.form.controls['file'].value).toBeNull();
  }));

  // RF-5: rejects file over 10MB
  it('test_file_size_validation_rejects_over_10mb', waitForAsync(async () => {
    await setup();

    const oversizedContent = new Uint8Array(11 * 1024 * 1024);
    const file = new File([oversizedContent], 'big.pdf', { type: 'application/pdf' });
    const event = { target: { files: [file] } } as unknown as Event;
    component.onFileChange(event);

    expect(component.fileError()).toBeTruthy();
    expect(component.fileError()).toContain('10 MB');
    expect(component.form.controls['file'].value).toBeNull();
  }));

  // RF-5: accepts valid PDF under 10MB
  it('test_file_validation_accepts_pdf_under_10mb', waitForAsync(async () => {
    await setup();

    const file = new File(['pdf content'], 'document.pdf', { type: 'application/pdf' });
    const event = { target: { files: [file] } } as unknown as Event;
    component.onFileChange(event);

    expect(component.fileError()).toBeNull();
    expect(component.form.controls['file'].value).toBeTruthy();
  }));

  // RF-5: rejects file with invalid MIME type
  it('test_file_validation_rejects_invalid_mime_type', waitForAsync(async () => {
    await setup();

    // File with .pdf extension but executable MIME type
    const file = new File(['content'], 'trick.pdf', { type: 'application/x-executable' });
    const event = { target: { files: [file] } } as unknown as Event;
    component.onFileChange(event);

    expect(component.fileError()).toBeTruthy();
    expect(component.fileError()).toContain('Tipo de fichero no permitido');
  }));

  // RF-6: rejects http:// URL
  it('test_url_validation_rejects_http_scheme', waitForAsync(async () => {
    await setup();

    component.uploadMode.set('link');
    component.form.controls['external_url'].setValue('http://ejemplo.com');
    component.form.controls['external_url'].markAsTouched();

    expect(component.form.controls['external_url'].valid).toBe(false);
  }));

  // RF-6: rejects non-URL string
  it('test_url_validation_rejects_non_url_string', waitForAsync(async () => {
    await setup();

    component.uploadMode.set('link');
    component.form.controls['external_url'].setValue('no es una url');
    component.form.controls['external_url'].markAsTouched();

    expect(component.form.controls['external_url'].valid).toBe(false);
  }));

  // RF-6: accepts valid https:// URL
  it('test_url_validation_accepts_valid_https', waitForAsync(async () => {
    await setup();

    component.uploadMode.set('link');
    component.form.controls['external_url'].setValue('https://ejemplo.com');

    expect(component.form.controls['external_url'].valid).toBe(true);
  }));

  // RF-10: form pre-filled in edit mode
  it('test_form_prefilled_in_edit_mode', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    expect(component.form.value.name).toBe(doc.name);
    expect(component.form.value.doc_type).toBe(doc.doc_type);
    expect(component.form.value.warranty_expires).toBe(doc.warranty_expires);
  }));

  // RF-13: error messages have role="alert"
  it('test_error_messages_have_role_alert', waitForAsync(async () => {
    await setup();

    component.form.controls['name'].setValue('');
    component.form.controls['name'].markAsTouched();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('[role="alert"]');
    expect(errorEl).toBeTruthy();
  }));

  // RF-12: shows toast on 500 error
  it('test_shows_toast_on_create_error', waitForAsync(async () => {
    await setup();

    documentsServiceSpy.createDocument$.and.returnValue(throwError(() => ({ status: 500 })));

    // Set up valid file
    const file = new File(['content'], 'doc.pdf', { type: 'application/pdf' });
    component.form.patchValue({ name: 'Test', file });
    component.fileError.set(null);

    component.onSubmit();
    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
    // Modal should remain open (dismiss not called)
    expect(modalCtrlSpy.dismiss).not.toHaveBeenCalled();
  }));

  // RF-12: shows toast on 413 error
  it('test_shows_toast_on_413_error', waitForAsync(async () => {
    await setup();

    documentsServiceSpy.createDocument$.and.returnValue(throwError(() => ({ status: 413 })));

    const file = new File(['content'], 'doc.pdf', { type: 'application/pdf' });
    component.form.patchValue({ name: 'Test', file });
    component.fileError.set(null);

    component.onSubmit();
    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ message: jasmine.stringContaining('tamaño máximo') })
    );
  }));

  // dismiss closes modal
  it('test_dismiss_calls_modal_dismiss', waitForAsync(async () => {
    await setup();

    component.dismiss();

    expect(modalCtrlSpy.dismiss).toHaveBeenCalledWith(null, 'cancel');
  }));
});
