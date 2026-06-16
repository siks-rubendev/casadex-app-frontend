import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DocumentsService } from './documents.service';
import { environment } from '../../../../environments/environment';
import { Document } from '../models/document.model';

const API = environment.apiUrl;

const makeDoc = (id = 'd1', homeId = 'h1'): Document => ({
  id,
  home_id: homeId,
  item_id: null,
  name: 'Escritura de compraventa',
  doc_type: 'ESCRITURA',
  warranty_expires: null,
  created_at: '2026-01-01T00:00:00Z'
});

describe('DocumentsService', () => {
  let service: DocumentsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DocumentsService]
    });
    service = TestBed.inject(DocumentsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // RF-1: GET /homes/{home_id}/documents
  it('test_loadDocuments_calls_get_homes_documents_endpoint', () => {
    const docs = [makeDoc()];
    service.loadDocuments$('h1').subscribe(result => {
      expect(result).toEqual(docs);
    });

    const req = httpMock.expectOne(`${API}/homes/h1/documents`);
    expect(req.request.method).toBe('GET');
    req.flush(docs);
  });

  // RF-8: GET /documents/{id}
  it('test_getDocument_calls_get_documents_id', () => {
    const doc = makeDoc();
    service.getDocument$('d1').subscribe(result => {
      expect(result).toEqual(doc);
    });

    const req = httpMock.expectOne(`${API}/documents/d1`);
    expect(req.request.method).toBe('GET');
    req.flush(doc);
  });

  // RF-5: POST /homes/{home_id}/documents with multipart/form-data
  it('test_createDocument_with_file_sends_multipart', () => {
    const doc = makeDoc();
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    service.createDocument$('h1', { name: 'Test PDF', file }).subscribe(result => {
      expect(result).toEqual(doc);
    });

    const req = httpMock.expectOne(`${API}/homes/h1/documents`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBe(true);
    req.flush(doc, { status: 201, statusText: 'Created' });
  });

  // RF-6: POST /homes/{home_id}/documents with JSON (external_url, no file)
  it('test_createDocument_without_file_sends_json_with_external_url', () => {
    const doc = makeDoc();
    service.createDocument$('h1', {
      name: 'Mi enlace',
      external_url: 'https://ejemplo.com/doc'
    }).subscribe(result => {
      expect(result).toEqual(doc);
    });

    const req = httpMock.expectOne(`${API}/homes/h1/documents`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(jasmine.objectContaining({
      name: 'Mi enlace',
      external_url: 'https://ejemplo.com/doc'
    }));
    req.flush(doc, { status: 201, statusText: 'Created' });
  });

  // RF-10: PATCH /documents/{id}
  it('test_updateDocument_calls_patch_documents_id', () => {
    const updated = { ...makeDoc(), name: 'Escritura actualizada' };
    service.updateDocument$('d1', { name: 'Escritura actualizada' }).subscribe(result => {
      expect(result).toEqual(updated);
    });

    const req = httpMock.expectOne(`${API}/documents/d1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'Escritura actualizada' });
    req.flush(updated);
  });

  // RF-11: DELETE /documents/{id}
  it('test_deleteDocument_calls_delete_documents_id', () => {
    service.deleteDocument$('d1').subscribe(result => {
      expect(result).toBeNull();
    });

    const req = httpMock.expectOne(`${API}/documents/d1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  // RF-9: GET /documents/{id}/download with responseType blob
  it('test_downloadDocument_calls_get_with_blob_response_type', () => {
    const blob = new Blob(['file content'], { type: 'application/pdf' });
    service.downloadDocument$('d1').subscribe(result => {
      expect(result).toBeTruthy();
    });

    const req = httpMock.expectOne(`${API}/documents/d1/download`);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(blob);
  });
});
