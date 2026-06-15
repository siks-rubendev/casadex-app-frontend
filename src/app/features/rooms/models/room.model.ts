export interface Room {
  id: string;          // UUID
  home_id: string;
  name: string;
  icon: string | null; // nombre de icono Ionic (p.ej. 'home-outline')
  created_at: string;  // ISO 8601
}

export interface CreateRoomRequest {
  name: string;
  icon?: string;
}

export interface UpdateRoomRequest {
  name?: string;
  icon?: string;
}
