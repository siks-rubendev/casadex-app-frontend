export type DocType = 'ESCRITURA' | 'GARANTIA' | 'CONTRATO' | 'SEGURO' | 'OTRO';

export interface Document {
  id: string;                       // UUID
  home_id: string | null;
  item_id: string | null;
  name: string;
  doc_type: DocType | null;
  warranty_expires: string | null;  // ISO date YYYY-MM-DD
  created_at: string;               // ISO 8601
  external_url?: string | null;
}

export interface CreateDocumentRequest {
  name: string;
  doc_type?: DocType | null;
  warranty_expires?: string | null; // YYYY-MM-DD
  file?: File;                      // undefined en modo enlace externo
  external_url?: string | null;     // solo en modo enlace externo
}

export interface UpdateDocumentRequest {
  name?: string;
  doc_type?: DocType | null;
  warranty_expires?: string | null;
}

// Estado de caducidad calculado en el frontend
export type ExpiryStatus = 'expired' | 'expiring-soon' | 'ok' | 'none';

/**
 * Calcula el estado de caducidad de un documento en base a warranty_expires.
 * Función pura para facilitar los tests unitarios.
 */
export function computeExpiryStatus(warrantyExpires: string | null): ExpiryStatus {
  if (!warrantyExpires) return 'none';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expires = new Date(warrantyExpires);
  expires.setHours(0, 0, 0, 0);
  if (expires < today) return 'expired';
  const diffDays = Math.floor((expires.getTime() - today.getTime()) / 86_400_000);
  if (diffDays <= 30) return 'expiring-soon';
  return 'ok';
}

/**
 * Devuelve el nombre del icono Ionicons correspondiente al tipo de documento.
 */
export function docTypeIcon(docType: DocType | null): string {
  switch (docType) {
    case 'ESCRITURA': return 'document-outline';
    case 'GARANTIA':  return 'shield-checkmark-outline';
    case 'CONTRATO':  return 'reader-outline';
    case 'SEGURO':    return 'umbrella-outline';
    case 'OTRO':      return 'attach-outline';
    default:          return 'document-outline';
  }
}

/**
 * Devuelve la etiqueta legible para un tipo de documento.
 */
export function docTypeLabel(docType: DocType | null): string {
  switch (docType) {
    case 'ESCRITURA': return 'Escritura';
    case 'GARANTIA':  return 'Garantía';
    case 'CONTRATO':  return 'Contrato';
    case 'SEGURO':    return 'Seguro';
    case 'OTRO':      return 'Otro';
    default:          return 'Sin tipo';
  }
}
