import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RoomsService } from './rooms.service';
import { environment } from '../../../../environments/environment';
import { Room } from '../models/room.model';
import { Item } from '../models/item.model';

const API = environment.apiUrl;

const makeRoom = (id = 'r1', homeId = 'h1'): Room => ({
  id,
  home_id: homeId,
  name: 'Salón',
  icon: 'home-outline',
  created_at: '2026-01-01T00:00:00Z'
});

const makeItem = (id = 'i1', roomId = 'r1'): Item => ({
  id,
  room_id: roomId,
  name: 'Sofá',
  status: 'COMPRADO',
  price: 1200,
  purchase_url: 'https://example.com',
  notes: 'Comprado en oferta',
  created_at: '2026-01-01T00:00:00Z'
});

describe('RoomsService', () => {
  let service: RoomsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RoomsService]
    });
    service = TestBed.inject(RoomsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  // RF-1: GET /homes/{home_id}/rooms
  it('test_loadRooms_calls_get_homes_rooms_endpoint', () => {
    const rooms = [makeRoom()];
    service.loadRooms$('h1').subscribe(result => {
      expect(result).toEqual(rooms);
    });

    const req = httpMock.expectOne(`${API}/homes/h1/rooms`);
    expect(req.request.method).toBe('GET');
    req.flush(rooms);
  });

  // RF-3: POST /homes/{home_id}/rooms
  it('test_createRoom_calls_post_homes_rooms', () => {
    const newRoom = makeRoom();
    service.createRoom$('h1', { name: 'Salón', icon: 'home-outline' }).subscribe(result => {
      expect(result).toEqual(newRoom);
    });

    const req = httpMock.expectOne(`${API}/homes/h1/rooms`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Salón', icon: 'home-outline' });
    req.flush(newRoom, { status: 201, statusText: 'Created' });
  });

  // RF-4: DELETE /rooms/{room_id}
  it('test_deleteRoom_calls_delete_rooms_id', () => {
    service.deleteRoom$('r1').subscribe(result => {
      expect(result).toBeNull();
    });

    const req = httpMock.expectOne(`${API}/rooms/r1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  // RF-7: GET /rooms/{room_id}/items?status=COMPRADO
  it('test_loadItems_calls_get_rooms_items_with_status', () => {
    const items = [makeItem()];
    service.loadItems$('r1', 'COMPRADO').subscribe(result => {
      expect(result).toEqual(items);
    });

    const req = httpMock.expectOne(`${API}/rooms/r1/items?status=COMPRADO`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('status')).toBe('COMPRADO');
    req.flush(items);
  });

  // RF-7: GET /rooms/{room_id}/items?status=WISHLIST
  it('test_loadItems_calls_get_rooms_items_with_wishlist_status', () => {
    const items: Item[] = [];
    service.loadItems$('r1', 'WISHLIST').subscribe(result => {
      expect(result).toEqual(items);
    });

    const req = httpMock.expectOne(`${API}/rooms/r1/items?status=WISHLIST`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('status')).toBe('WISHLIST');
    req.flush(items);
  });

  // RF-9: POST /rooms/{room_id}/items
  it('test_createItem_calls_post_rooms_id_items', () => {
    const newItem = makeItem();
    service.createItem$('r1', {
      name: 'Sofá',
      status: 'COMPRADO',
      price: 1200,
      purchase_url: 'https://example.com',
      notes: 'Comprado en oferta'
    }).subscribe(result => {
      expect(result).toEqual(newItem);
    });

    const req = httpMock.expectOne(`${API}/rooms/r1/items`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Sofá',
      status: 'COMPRADO',
      price: 1200,
      purchase_url: 'https://example.com',
      notes: 'Comprado en oferta'
    });
    req.flush(newItem, { status: 201, statusText: 'Created' });
  });

  // RF-10: PATCH /items/{item_id}
  it('test_updateItem_calls_patch_items_id', () => {
    const updatedItem = { ...makeItem(), name: 'Sofá actualizado' };
    service.updateItem$('i1', { name: 'Sofá actualizado' }).subscribe(result => {
      expect(result).toEqual(updatedItem);
    });

    const req = httpMock.expectOne(`${API}/items/i1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'Sofá actualizado' });
    req.flush(updatedItem);
  });

  // RF-11: DELETE /items/{item_id}
  it('test_deleteItem_calls_delete_items_id', () => {
    service.deleteItem$('i1').subscribe(result => {
      expect(result).toBeNull();
    });

    const req = httpMock.expectOne(`${API}/items/i1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  // PATCH /rooms/{room_id}
  it('test_updateRoom_calls_patch_rooms_id', () => {
    const updatedRoom = { ...makeRoom(), name: 'Salón actualizado' };
    service.updateRoom$('r1', { name: 'Salón actualizado' }).subscribe(result => {
      expect(result).toEqual(updatedRoom);
    });

    const req = httpMock.expectOne(`${API}/rooms/r1`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'Salón actualizado' });
    req.flush(updatedRoom);
  });
});
