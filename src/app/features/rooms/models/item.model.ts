export type ItemStatus = 'COMPRADO' | 'WISHLIST';

export interface Item {
  id: string;                 // UUID
  room_id: string;
  name: string;
  status: ItemStatus;
  price: number | null;       // en euros
  purchase_url: string | null;
  notes: string | null;
  created_at: string;         // ISO 8601
}

export interface CreateItemRequest {
  name: string;
  status: ItemStatus;
  price?: number | null;
  purchase_url?: string | null;
  notes?: string | null;
}

export interface UpdateItemRequest {
  name?: string;
  status?: ItemStatus;
  price?: number | null;
  purchase_url?: string | null;
  notes?: string | null;
}
