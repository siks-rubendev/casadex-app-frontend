import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HomeMembersComponent } from './home-members.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { AlertController, ToastController, provideIonicAngular } from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { Home, HomeMember } from '../../../core/home-context/home.model';
import { of, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { provideRouter } from '@angular/router';

const makeAdminMember = (userId: string, email: string): HomeMember => ({
  id: `member-${userId}`,
  home_id: 'h1',
  user_id: userId,
  role: 'ADMIN',
  joined_at: '2026-01-01T00:00:00Z',
  user: { id: userId, email, name: 'Admin User' }
});

const makeMemberMember = (userId: string, email: string): HomeMember => ({
  id: `member-${userId}`,
  home_id: 'h1',
  user_id: userId,
  role: 'MEMBER',
  joined_at: '2026-01-01T00:00:00Z',
  user: { id: userId, email, name: 'Regular User' }
});

const makeHome = (id: string, name: string): Home => ({
  id,
  name,
  owner_id: 'owner-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role: 'ADMIN'
});

/** HomeDetailResponse — shape returned by GET /homes/{id} (no role) */
const makeHomeResponse = (id: string, name: string) => ({
  id,
  name,
  owner_id: 'owner-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z'
});

describe('HomeMembersComponent', () => {
  let fixture: ComponentFixture<HomeMembersComponent>;
  let component: HomeMembersComponent;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let alertCtrlSpy: jasmine.SpyObj<AlertController>;
  let toastCtrlSpy: jasmine.SpyObj<ToastController>;
  let httpMock: HttpTestingController;

  const setupWithMembers = async (
    home: Home,
    currentUserId: string,
    members: HomeMember[]
  ) => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', [
      'inviteMember$', 'removeMember$', 'leaveHome$'
    ], {
      homes: signal([home]),
      activeHome: signal(home),
      currentUserId: signal(currentUserId)
    });
    homeContextSpy.inviteMember$.and.returnValue(
      of(makeMemberMember('u-new', 'new@test.com'))
    );
    homeContextSpy.removeMember$.and.returnValue(of(undefined as unknown as void));
    homeContextSpy.leaveHome$.and.returnValue(of(undefined as unknown as void));

    const alertPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    alertCtrlSpy = jasmine.createSpyObj('AlertController', ['create']);
    alertCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: alertPresent } as unknown as HTMLIonAlertElement)
    );

    toastCtrlSpy = jasmine.createSpyObj('ToastController', ['create']);
    toastCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: jasmine.createSpy('present') } as unknown as HTMLIonToastElement)
    );

    await TestBed.configureTestingModule({
      imports: [HomeMembersComponent, HttpClientTestingModule],
      providers: [
        provideRouter([]),
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: AlertController, useValue: alertCtrlSpy },
        { provide: ToastController, useValue: toastCtrlSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (_key: string) => home.id
              }
            }
          }
        }
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(HomeMembersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Flush the forkJoin: GET /homes/{id} + GET /homes/{id}/members
    httpMock.expectOne(`${environment.apiUrl}/homes/${home.id}`).flush(makeHomeResponse(home.id, home.name));
    httpMock.expectOne(`${environment.apiUrl}/homes/${home.id}/members`).flush(members);
    fixture.detectChanges();
  };

  afterEach(() => {
    httpMock?.verify();
    TestBed.resetTestingModule();
  });

  it('should create', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);
    expect(component).toBeTruthy();
  }));

  // RF-8 / CA-12: expel button only visible for ADMIN, not on self
  it('should show expel button for ADMIN on other members but not on self', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'admin-1', [admin, member]);

    const expelButtons = fixture.nativeElement.querySelectorAll('[aria-label="Expulsar a member@test.com"]');
    expect(expelButtons.length).toBe(1);

    const selfExpelButton = fixture.nativeElement.querySelector('[aria-label="Expulsar a admin@test.com"]');
    expect(selfExpelButton).toBeNull();
  }));

  // CA-12: MEMBER user does not see expel button
  it('should not show expel button for MEMBER users', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'member-1', [admin, member]);

    const expelButtons = fixture.nativeElement.querySelectorAll('[aria-label^="Expulsar"]');
    expect(expelButtons.length).toBe(0);
  }));

  // CA-9: invite section visible only for ADMIN
  it('should show invite section for ADMIN user', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);

    const inviteSection = fixture.nativeElement.querySelector('.invite-section');
    expect(inviteSection).toBeTruthy();
  }));

  it('should not show invite section for MEMBER user', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'member-1', [admin, member]);

    const inviteSection = fixture.nativeElement.querySelector('.invite-section');
    expect(inviteSection).toBeNull();
  }));

  // CA-13: "Salir del hogar" visible only for MEMBER
  it('should show leave button for MEMBER user', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'member-1', [admin, member]);

    const leaveSection = fixture.nativeElement.querySelector('.leave-section');
    expect(leaveSection).toBeTruthy();
  }));

  it('should not show leave button for ADMIN user', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);

    const leaveSection = fixture.nativeElement.querySelector('.leave-section');
    expect(leaveSection).toBeNull();
  }));

  // RF-8: confirm remove member opens alert
  it('should open confirmation alert when confirmRemoveMember is called', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'admin-1', [admin, member]);

    await component.confirmRemoveMember(member);

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Expulsar miembro' })
    );
  }));

  // RF-9: confirm leave home opens alert
  it('should open confirmation alert when confirmLeaveHome is called', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    const member = makeMemberMember('member-1', 'member@test.com');
    await setupWithMembers(home, 'member-1', [admin, member]);

    await component.confirmLeaveHome();

    expect(alertCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ header: 'Salir del hogar' })
    );
  }));

  // RF-7: invite member calls homeContext.inviteMember$
  it('should call inviteMember$ when inviteMember is called with valid email', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);

    component.inviteEmail = 'new@test.com';
    await component.inviteMember();

    expect(homeContextSpy.inviteMember$).toHaveBeenCalledWith('h1', 'new@test.com');
  }));

  // RF-7 / CA-10: 409 error shows correct toast
  it('should show "already member" toast on 409 error when inviting', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);
    homeContextSpy.inviteMember$.and.returnValue(throwError(() => ({ status: 409 })));

    component.inviteEmail = 'existing@test.com';
    await component.inviteMember();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ message: 'Este usuario ya es miembro del hogar.' })
    );
  }));

  // RF-10: 403 error shows correct toast
  it('should show permission error toast on 403 when inviting', waitForAsync(async () => {
    const home = makeHome('h1', 'Mi Casa');
    const admin = makeAdminMember('admin-1', 'admin@test.com');
    await setupWithMembers(home, 'admin-1', [admin]);
    homeContextSpy.inviteMember$.and.returnValue(throwError(() => ({ status: 403 })));

    component.inviteEmail = 'someone@test.com';
    await component.inviteMember();

    expect(toastCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ message: 'No tienes permiso para realizar esta acción.' })
    );
  }));
});
