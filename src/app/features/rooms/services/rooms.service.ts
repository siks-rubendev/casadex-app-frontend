import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Room, CreateRoomRequest, UpdateRoomRequest } from '../models/room.model';
import { Item, ItemStatus, CreateItemRequest, UpdateItemRequest } from '../models/item.model';

@Injectable({ providedIn: 'root' })
export class RoomsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Carga la lista de estancias del hogar activo.
   * Emite Room[] y completa. Errores HTTP propagados al llamante.
   */
  loadRooms$(homeId: string): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/homes/${homeId}/rooms`);
  }

  /**
   * Crea una nueva estancia. Emite la Room creada y completa.
   */
  createRoom$(homeId: string, req: CreateRoomRequest): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/homes/${homeId}/rooms`, req);
  }

  /**
   * Actualiza el nombre o icono de una estancia. Emite la Room actualizada.
   */
  updateRoom$(roomId: string, req: UpdateRoomRequest): Observable<Room> {
    return this.http.patch<Room>(`${this.apiUrl}/rooms/${roomId}`, req);
  }

  /**
   * Elimina una estancia. Emite void cuando el backend devuelve 204.
   */
  deleteRoom$(roomId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/rooms/${roomId}`);
  }

  /**
   * Carga los ítems de una estancia filtrados por status.
   */
  loadItems$(roomId: string, status: ItemStatus): Observable<Item[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<Item[]>(`${this.apiUrl}/rooms/${roomId}/items`, { params });
  }

  /**
   * Crea un nuevo ítem. Emite el Item creado y completa.
   */
  createItem$(roomId: string, req: CreateItemRequest): Observable<Item> {
    return this.http.post<Item>(`${this.apiUrl}/rooms/${roomId}/items`, req);
  }

  /**
   * Actualiza los campos de un ítem. Emite el Item actualizado.
   */
  updateItem$(itemId: string, req: UpdateItemRequest): Observable<Item> {
    return this.http.patch<Item>(`${this.apiUrl}/items/${itemId}`, req);
  }

  /**
   * Elimina un ítem. Emite void cuando el backend devuelve 204.
   */
  deleteItem$(itemId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/items/${itemId}`);
  }
}
