import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Document,
  DocType,
  CreateDocumentRequest,
  UpdateDocumentRequest
} from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Carga la lista de documentos del hogar.
   * El filtrado por docType se realiza siempre en el cliente (computed Signal).
   * Emite Document[] y completa. Errores HTTP propagados al llamante.
   */
  loadDocuments$(homeId: string, docType?: DocType): Observable<Document[]> {
    // docType param reserved for future server-side filtering; current MVP filters client-side
    void docType;
    return this.http.get<Document[]>(`${this.apiUrl}/homes/${homeId}/documents`);
  }

  /**
   * Carga el detalle de un documento por ID.
   */
  getDocument$(docId: string): Observable<Document> {
    return this.http.get<Document>(`${this.apiUrl}/documents/${docId}`);
  }

  /**
   * Crea un nuevo documento.
   * Si req.file es undefined, envía JSON con external_url (modo enlace externo).
   * Si req.file está definido, envía multipart/form-data.
   */
  createDocument$(homeId: string, req: CreateDocumentRequest): Observable<Document> {
    if (req.file) {
      // Modo archivo: multipart/form-data
      const formData = new FormData();
      formData.append('file', req.file);
      formData.append('name', req.name);
      if (req.doc_type != null) {
        formData.append('doc_type', req.doc_type);
      }
      if (req.warranty_expires != null) {
        formData.append('warranty_expires', req.warranty_expires);
      }
      return this.http.post<Document>(`${this.apiUrl}/homes/${homeId}/documents`, formData);
    } else {
      // Modo enlace externo: JSON
      const body: Record<string, unknown> = { name: req.name };
      if (req.doc_type != null) body['doc_type'] = req.doc_type;
      if (req.warranty_expires != null) body['warranty_expires'] = req.warranty_expires;
      if (req.external_url != null) body['external_url'] = req.external_url;
      return this.http.post<Document>(`${this.apiUrl}/homes/${homeId}/documents`, body);
    }
  }

  /**
   * Actualiza metadatos de un documento. Emite el Document actualizado.
   */
  updateDocument$(docId: string, req: UpdateDocumentRequest): Observable<Document> {
    return this.http.patch<Document>(`${this.apiUrl}/documents/${docId}`, req);
  }

  /**
   * Elimina un documento. Emite void cuando el backend devuelve 204.
   */
  deleteDocument$(docId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/documents/${docId}`);
  }

  /**
   * Descarga autenticada: devuelve el Blob del fichero.
   * El JwtInterceptor añade el Bearer automáticamente.
   */
  downloadDocument$(docId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/documents/${docId}/download`, {
      responseType: 'blob'
    });
  }
}
