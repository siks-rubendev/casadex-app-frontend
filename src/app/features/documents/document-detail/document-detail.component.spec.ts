import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DocumentDetailPage } from './document-detail.component';
import { DocumentsService } from '../services/documents.service';
import {
  AlertController,
  ModalController,
  ToastController,
  provideIonicAngular
} from '@ionic/angular/standalone';
import { provideRouter, ActivatedRoute, Router } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { Document } from '../models/document.model';

const makeDoc = (id = 'd1', warrantyExpires: string | null = null): Document => ({
  id,
  home_id: 'h1',
  item_id: null,
  name: 'Escritura de compraventa',
  doc_type: 'ESCRITURA',
  warranty_expires: warrantyExpires,
  created_at: '2026-01-01T00:00:00Z'
});

describe('DocumentDetailPage', () => {
  let fixture: ComponentFixture<DocumentDetailPage>;
  let component: DocumentDetailPage;
  let documentsServiceSpy: jasmine.SpyObj<DocumentsService>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;
  let routerSpy: jasmine.SpyObj<Router>;

  const setup = async (doc: Document | null, getDocError?: { status: number }) => {
    documentsServiceSpy = jasmine.createSpyObj('DocumentsService', [
      'getDocument$', 'downloadDocument$', 'deleteDocument$', 'updateDocument$'
    ]);

    if (getDocError) {
      documentsServiceSpy.getDocument$.and.returnValue(throwError(() => getDocError));
    } else if (doc) {
      documentsServiceSpy.getDocument$.and.returnValue(of(doc));
    } else {
      documentsServiceSpy.getDocument$.and.returnValue(of(makeDoc()));
    }

    documentsServiceSpy.deleteDocument$.and.returnValue(of(undefined as unknown as void));
    documentsServiceSpy.downloadDocument$.and.returnValue(
      of(new Blob(['content'], { type: 'application/pdf' }))
    );

    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);
    const alertPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    alertCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: alertPresent } as unknown as HTMLIonAlertElement)
    );

    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create']);
    const modalPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    const modalDismiss = jasmine.createSpy('onDidDismiss').and.returnValue(Promise.resolve({ data: null }));
    modalCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: modalPresent, onDidDismiss: modalDismiss } as unknown as HTMLIonModalElement)
    );

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      events: new Subject()
    });
    routerSpy.navigate.and.returnValue(Promise.resolve(true));

    await TestBed.configureTestingModule({
      imports: [DocumentDetailPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: DocumentsService, useValue: documentsServiceSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => key === 'docId' ? 'd1' : null
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-8: Loads document and shows it
  it('test_loads_and_displays_document', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    expect(documentsServiceSpy.getDocument$).toHaveBeenCalledWith('d1');
    expect(component.doc()).toEqual(doc);
    const card = fixture.nativeElement.querySelector('ion-card');
    expect(card).toBeTruthy();
  }));

  // RF-9: Download button shows spinner while downloading
  it('test_download_button_shows_spinner_while_downloading', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    // Set downloading state to true
    component.downloading.set(true);
    fixture.detectChanges();

    const spinner = fixture.nativeElement.querySelector('.action-buttons ion-spinner');
    expect(spinner).toBeTruthy();
  }));

  // RF-11: Delete navigates to list after success
  it('test_delete_navigates_to_list_after_success', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    // Call deleteDocument private method directly
    (component as unknown as { deleteDocument: (id: string) => void })['deleteDocument']('d1');
    await fixture.whenStable();

    expect(documentsServiceSpy.deleteDocument$).toHaveBeenCalledWith('d1');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/app/documents']);
  }));

  // RF-11: onDelete shows confirmation alert
  it('test_delete_shows_confirmation_alert', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    await component.onDelete();

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Eliminar documento' })
    );
  }));

  // RF-12: navigates to list on 404
  it('test_navigates_to_list_on_404', waitForAsync(async () => {
    await setup(null, { status: 404 });
    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/app/documents']);
  }));

  // RF-10: Edit opens modal
  it('test_edit_opens_modal', waitForAsync(async () => {
    const doc = makeDoc();
    await setup(doc);

    await component.onEdit();

    expect(modalCtrlSpy.create).toHaveBeenCalled();
  }));
});
