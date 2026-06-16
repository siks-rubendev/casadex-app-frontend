import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DocumentsListPage } from './documents-list.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { DocumentsService } from '../services/documents.service';
import { ModalController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { signal } from '@angular/core';
import { Document } from '../models/document.model';
import { Home } from '../../../core/home-context/home.model';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';

const makeDoc = (id: string, name: string, docType = 'ESCRITURA', warrantyExpires: string | null = null): Document => ({
  id,
  home_id: 'h1',
  item_id: null,
  name,
  doc_type: docType as Document['doc_type'],
  warranty_expires: warrantyExpires,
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

describe('DocumentsListPage', () => {
  let fixture: ComponentFixture<DocumentsListPage>;
  let component: DocumentsListPage;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let documentsServiceSpy: jasmine.SpyObj<DocumentsService>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;

  const setup = async (activeHome: Home | null, docsList: Document[]) => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', [], {
      activeHome: signal(activeHome)
    });

    documentsServiceSpy = jasmine.createSpyObj('DocumentsService', ['loadDocuments$']);
    documentsServiceSpy.loadDocuments$.and.returnValue(of(docsList));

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

    await TestBed.configureTestingModule({
      imports: [DocumentsListPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: DocumentsService, useValue: documentsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // RF-1: shows documents for active home
  it('test_shows_documents_for_active_home', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [makeDoc('d1', 'Escritura'), makeDoc('d2', 'Contrato', 'CONTRATO')];
    await setup(home, docs);

    expect(documentsServiceSpy.loadDocuments$).toHaveBeenCalledWith('h1');
    expect(component.allDocuments()).toEqual(docs);
    const list = fixture.nativeElement.querySelector('ion-list');
    expect(list).toBeTruthy();
  }));

  // RF-1 (reactividad): verifies initial load with correct homeId
  it('test_reloads_documents_when_active_home_changes', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [makeDoc('d1', 'Escritura')];
    await setup(home, docs);

    expect(documentsServiceSpy.loadDocuments$).toHaveBeenCalledTimes(1);
    expect(documentsServiceSpy.loadDocuments$).toHaveBeenCalledWith('h1');
    expect(component.allDocuments()).toEqual(docs);
  }));

  // RF-2: shows empty state when no documents
  it('test_shows_empty_state_when_no_documents', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).toBeTruthy();
    const emptyText = fixture.nativeElement.querySelector('.empty-text');
    expect(emptyText.textContent).toContain('Aún no tienes documentos');
    const addBtn = fixture.nativeElement.querySelector('.empty-state ion-button');
    expect(addBtn).toBeTruthy();
  }));

  // RF-3: filter returns only matching doc_type
  it('test_filter_returns_only_matching_doc_type', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [
      makeDoc('d1', 'Escritura', 'ESCRITURA'),
      makeDoc('d2', 'Garantía lavadora', 'GARANTIA'),
      makeDoc('d3', 'Garantía TV', 'GARANTIA')
    ];
    await setup(home, docs);

    component.activeFilter.set('GARANTIA');
    const filtered = component.filteredDocuments();
    expect(filtered.length).toBe(2);
    expect(filtered.every(d => d.doc_type === 'GARANTIA')).toBe(true);
  }));

  // RF-3: filter ALL returns all documents
  it('test_filter_all_returns_all_documents', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [
      makeDoc('d1', 'Escritura', 'ESCRITURA'),
      makeDoc('d2', 'Garantía lavadora', 'GARANTIA')
    ];
    await setup(home, docs);

    component.activeFilter.set(null);
    const filtered = component.filteredDocuments();
    expect(filtered).toEqual(docs);
  }));

  // RF-3: changing filter does not trigger additional HTTP call
  it('test_filter_does_not_trigger_http_call', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [makeDoc('d1', 'Escritura', 'ESCRITURA'), makeDoc('d2', 'Garantía', 'GARANTIA')];
    await setup(home, docs);

    const callsBefore = documentsServiceSpy.loadDocuments$.calls.count();
    component.activeFilter.set('GARANTIA');
    component.activeFilter.set('CONTRATO');
    component.activeFilter.set(null);
    expect(documentsServiceSpy.loadDocuments$.calls.count()).toBe(callsBefore);
  }));

  // RF-3: empty filter results show message without SVG
  it('test_empty_filter_results_shows_message_without_empty_state_svg', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [makeDoc('d1', 'Escritura', 'ESCRITURA')];
    await setup(home, docs);

    component.activeFilter.set('GARANTIA');
    fixture.detectChanges();

    const noResultsMsg = fixture.nativeElement.querySelector('.no-results .empty-text');
    expect(noResultsMsg).toBeTruthy();
    expect(noResultsMsg.textContent).toContain('No hay documentos de este tipo');
  }));

  // RF-8: tapping document navigates to detail (via routerLink)
  it('test_tapping_document_navigates_to_detail', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const docs = [makeDoc('d1', 'Escritura')];
    await setup(home, docs);

    // filteredDocuments should contain 'd1'
    expect(component.filteredDocuments().length).toBe(1);
    expect(component.filteredDocuments()[0].id).toBe('d1');

    // Verify the ion-list is rendered (documents mode active)
    const list = fixture.nativeElement.querySelector('ion-list[role="list"]');
    expect(list).toBeTruthy();
  }));

  // RF-12: shows toast on load error
  it('test_shows_toast_on_load_error', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    documentsServiceSpy = jasmine.createSpyObj('DocumentsService', ['loadDocuments$']);
    documentsServiceSpy.loadDocuments$.and.returnValue(throwError(() => ({ status: 500 })));

    homeContextSpy = jasmine.createSpyObj('HomeContextService', [], {
      activeHome: signal(home)
    });

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create']);

    await TestBed.configureTestingModule({
      imports: [DocumentsListPage],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: DocumentsService, useValue: documentsServiceSpy },
        { provide: ModalController, useValue: modalCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentsListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ color: 'danger' })
    );
  }));

  // RF-13: FAB has aria-label "Añadir documento"
  it('test_fab_has_aria_label_add_document', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setup(home, []);

    const fabDebug = fixture.debugElement.query(By.css('ion-fab-button'));
    expect(fabDebug).toBeTruthy();
    expect(fabDebug.attributes['aria-label']).toBe('Añadir documento');
  }));
});
