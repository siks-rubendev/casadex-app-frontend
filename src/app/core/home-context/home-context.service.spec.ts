import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HomeContextService } from './home-context.service';
import { Home, HomeMember } from './home.model';
import { environment } from '../../../environments/environment';

const makeHome = (id: string, name: string): Home => ({
  id,
  name,
  owner_id: 'owner-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role: 'ADMIN'
});

const makeMember = (userId: string, email: string, role: 'ADMIN' | 'MEMBER' = 'MEMBER'): HomeMember => ({
  id: `member-${userId}`,
  home_id: 'h1',
  user_id: userId,
  role,
  joined_at: '2026-01-01T00:00:00Z',
  user: { id: userId, email, name: 'Test User' }
});

const ME_URL = `${environment.apiUrl}/auth/me`;
const HOMES_URL = `${environment.apiUrl}/homes`;

function flushLoad(
  httpMock: HttpTestingController,
  homes: Home[],
  userId = 'owner-1'
): void {
  httpMock.expectOne(HOMES_URL).flush(homes);
  httpMock.expectOne(ME_URL).flush({ id: userId, email: 'u@t.com', name: 'User', created_at: '' });
}

describe('HomeContextService', () => {
  let service: HomeContextService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(HomeContextService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('homes signal starts empty', () => {
    expect(service.homes()).toEqual([]);
  });

  it('activeHome signal starts null', () => {
    expect(service.activeHome()).toBeNull();
  });

  // RF-2: loadHomes with matching activeHomeId
  describe('loadHomes()', () => {
    it('should load homes and restore activeHomeId from localStorage', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      localStorage.setItem('activeHomeId', 'h2');

      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      expect(service.homes()).toEqual(homes);
      expect(service.activeHome()?.id).toBe('h2');
    });

    // RF-2: activeHomeId not found in list → select homes[0]
    it('should fall back to homes[0] when saved activeHomeId is not in list', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      localStorage.setItem('activeHomeId', 'non-existent-id');

      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      expect(service.activeHome()?.id).toBe('h1');
    });

    // RF-2: no activeHomeId in localStorage → select homes[0]
    it('should select homes[0] when no activeHomeId is stored', async () => {
      const homes = [makeHome('h1', 'Home A')];

      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      expect(service.activeHome()?.id).toBe('h1');
    });

    // RF-2: empty list → activeHome null
    it('should set activeHome to null when homes list is empty', async () => {
      const promise = service.loadHomes();
      flushLoad(httpMock, []);
      await promise;

      expect(service.activeHome()).toBeNull();
    });

    it('should resolve without error if GET /homes fails', async () => {
      const promise = service.loadHomes();
      httpMock.expectOne(HOMES_URL).flush('Server error', { status: 500, statusText: 'Internal Server Error' });
      httpMock.expectOne(ME_URL).flush('Server error', { status: 500, statusText: 'Internal Server Error' });
      await expectAsync(promise).toBeResolved();
    });

    it('should set currentUserId from GET /auth/me', async () => {
      const promise = service.loadHomes();
      flushLoad(httpMock, [], 'user-123');
      await promise;

      expect(service.currentUserId()).toBe('user-123');
    });
  });

  // RF-4: setActiveHome
  describe('setActiveHome()', () => {
    it('should update activeHome signal and persist to localStorage', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.setActiveHome('h2');

      expect(service.activeHome()?.id).toBe('h2');
      expect(localStorage.getItem('activeHomeId')).toBe('h2');
    });

    it('should not change state if homeId does not exist in homes()', async () => {
      const homes = [makeHome('h1', 'Home A')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.setActiveHome('non-existent');

      // activeHome remains h1 (set by loadHomes as first home)
      expect(service.activeHome()?.id).toBe('h1');
    });
  });

  // RF-1: createHome$
  describe('createHome$()', () => {
    it('should POST /homes, add home to signal and set it as active', () => {
      // Server returns HomeResponse (no role)
      const serverResponse = {
        id: 'h-new',
        name: 'New Casa',
        owner_id: 'owner-1',
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z'
      };
      let result: Home | undefined;

      service.createHome$('New Casa').subscribe(h => (result = h));

      const req = httpMock.expectOne(HOMES_URL);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'New Casa' });
      req.flush(serverResponse);

      expect(result).toBeTruthy();
      expect(result!.id).toBe('h-new');
      expect(result!.role).toBe('ADMIN');
      const stored = service.homes().find(h => h.id === 'h-new');
      expect(stored).toBeTruthy();
      expect(stored!.role).toBe('ADMIN');
      expect(service.activeHome()?.id).toBe('h-new');
      expect(localStorage.getItem('activeHomeId')).toBe('h-new');
    });
  });

  // RF-5: renameHome$
  describe('renameHome$()', () => {
    it('should PATCH /homes/{id} and update homes and activeHome signals preserving role', async () => {
      const original = makeHome('h1', 'Old Name');
      // Server returns HomeResponse (no role)
      const serverRenamed = {
        id: 'h1',
        name: 'New Name',
        owner_id: 'owner-1',
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-02T00:00:00Z'
      };

      const promise = service.loadHomes();
      flushLoad(httpMock, [original]);
      await promise;

      service.setActiveHome('h1');

      let result: Home | undefined;
      service.renameHome$('h1', 'New Name').subscribe(h => (result = h));

      const req = httpMock.expectOne(`${environment.apiUrl}/homes/h1`);
      expect(req.request.method).toBe('PATCH');
      req.flush(serverRenamed);

      expect(service.homes()[0].name).toBe('New Name');
      expect(service.homes()[0].role).toBe('ADMIN');
      expect(service.activeHome()?.name).toBe('New Name');
    });
  });

  // RF-6: deleteHome$
  describe('deleteHome$()', () => {
    it('should DELETE /homes/{id} and remove from homes signal', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.deleteHome$('h1').subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/homes/h1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });

      expect(service.homes().find(h => h.id === 'h1')).toBeUndefined();
    });

    it('should adjust activeHome to first remaining home after deleting active', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.setActiveHome('h1');
      service.deleteHome$('h1').subscribe();
      httpMock.expectOne(`${environment.apiUrl}/homes/h1`).flush(null, { status: 204, statusText: 'No Content' });

      expect(service.activeHome()?.id).toBe('h2');
    });

    it('should set activeHome to null if last home is deleted', async () => {
      const homes = [makeHome('h1', 'Home A')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.setActiveHome('h1');
      service.deleteHome$('h1').subscribe();
      httpMock.expectOne(`${environment.apiUrl}/homes/h1`).flush(null, { status: 204, statusText: 'No Content' });

      expect(service.activeHome()).toBeNull();
      expect(localStorage.getItem('activeHomeId')).toBeNull();
    });
  });

  // RF-7: inviteMember$
  describe('inviteMember$()', () => {
    it('should POST /homes/{id}/members and return the new member', async () => {
      const home = makeHome('h1', 'Home A');
      const promise = service.loadHomes();
      flushLoad(httpMock, [home]);
      await promise;

      const newMember = makeMember('u2', 'invited@test.com');

      let result: HomeMember | undefined;
      service.inviteMember$('h1', 'invited@test.com').subscribe(m => (result = m));

      const req = httpMock.expectOne(`${environment.apiUrl}/homes/h1/members`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'invited@test.com' });
      req.flush(newMember);

      expect(result).toEqual(newMember);
    });
  });

  // RF-8: removeMember$
  describe('removeMember$()', () => {
    it('should DELETE /homes/{id}/members/{uid}', async () => {
      const home = makeHome('h1', 'Home A');
      const promise = service.loadHomes();
      flushLoad(httpMock, [home]);
      await promise;

      service.removeMember$('h1', 'u2').subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/homes/h1/members/u2`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });
    });
  });

  // RF-9: leaveHome$
  describe('leaveHome$()', () => {
    it('should DELETE /homes/{id}/members/me and remove home from signal', async () => {
      const homes = [makeHome('h1', 'Home A'), makeHome('h2', 'Home B')];
      const promise = service.loadHomes();
      flushLoad(httpMock, homes);
      await promise;

      service.setActiveHome('h1');
      service.leaveHome$('h1').subscribe();

      const req = httpMock.expectOne(`${environment.apiUrl}/homes/h1/members/me`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });

      expect(service.homes().find(h => h.id === 'h1')).toBeUndefined();
      expect(service.activeHome()?.id).toBe('h2');
    });
  });
});
