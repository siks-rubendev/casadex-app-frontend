import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HomePickerComponent } from './home-picker.component';
import { HomeContextService } from '../../../core/home-context/home-context.service';
import { ActionSheetController, ModalController, provideIonicAngular } from '@ionic/angular/standalone';
import { signal } from '@angular/core';
import { Home } from '../../../core/home-context/home.model';
import { ActionSheetButton } from '@ionic/core';

const makeHome = (id: string, name: string): Home => ({
  id,
  name,
  owner_id: 'owner-1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  role: 'ADMIN'
});

interface SheetConfig {
  header?: string;
  buttons?: (string | ActionSheetButton)[];
}

type ButtonLike = { text?: string; icon?: string; handler?: () => void };

function asButtonObj(b: string | ActionSheetButton): ButtonLike {
  return typeof b === 'string' ? { text: b } : b as ButtonLike;
}

describe('HomePickerComponent', () => {
  let fixture: ComponentFixture<HomePickerComponent>;
  let component: HomePickerComponent;
  let homeContextSpy: jasmine.SpyObj<HomeContextService>;
  let actionSheetCtrlSpy: jasmine.SpyObj<ActionSheetController>;
  let modalCtrlSpy: jasmine.SpyObj<ModalController>;

  const setupWithHomes = async (homes: Home[], activeHome: Home | null) => {
    homeContextSpy = jasmine.createSpyObj('HomeContextService', ['setActiveHome'], {
      homes: signal(homes),
      activeHome: signal(activeHome),
      currentUserId: signal(null)
    });

    const sheetPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    actionSheetCtrlSpy = jasmine.createSpyObj('ActionSheetController', ['create']);
    actionSheetCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: sheetPresent } as unknown as HTMLIonActionSheetElement)
    );

    const modalPresent = jasmine.createSpy('present').and.returnValue(Promise.resolve());
    modalCtrlSpy = jasmine.createSpyObj('ModalController', ['create', 'dismiss']);
    modalCtrlSpy.create.and.returnValue(
      Promise.resolve({ present: modalPresent } as unknown as HTMLIonModalElement)
    );

    await TestBed.configureTestingModule({
      imports: [HomePickerComponent],
      providers: [
        provideIonicAngular({}),
        { provide: HomeContextService, useValue: homeContextSpy },
        { provide: ActionSheetController, useValue: actionSheetCtrlSpy },
        { provide: ModalController, useValue: modalCtrlSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // CA-4: chip shows active home name
  it('should display active home name in chip', async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setupWithHomes([home], home);

    const chip = fixture.nativeElement.querySelector('ion-chip');
    expect(chip.textContent).toContain('Mi Casa');
  });

  // CA-4: chip shows "Sin hogar" when no active home
  it('should display "Sin hogar" when activeHome is null', async () => {
    await setupWithHomes([], null);

    const chip = fixture.nativeElement.querySelector('ion-chip');
    expect(chip.textContent).toContain('Sin hogar');
  });

  // CA-18: aria-label
  it('should have descriptive aria-label on chip', async () => {
    const home = makeHome('h1', 'Mi Casa');
    await setupWithHomes([home], home);

    const chip = fixture.nativeElement.querySelector('ion-chip');
    const label = chip.getAttribute('aria-label');
    expect(label).toContain('Mi Casa');
    expect(label).toContain('Pulsa para cambiar');
  });

  it('should have aria-label with "Sin hogar" when no active home', async () => {
    await setupWithHomes([], null);

    const chip = fixture.nativeElement.querySelector('ion-chip');
    const label = chip.getAttribute('aria-label');
    expect(label).toContain('Sin hogar');
  });

  // CA-5: opens action sheet when homes exist
  it('should open action sheet when homes list is not empty', async () => {
    const homes = [makeHome('h1', 'Mi Casa'), makeHome('h2', 'Playa')];
    await setupWithHomes(homes, homes[0]);

    await component.openPicker();

    expect(actionSheetCtrlSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({
        header: 'Seleccionar hogar'
      })
    );
  });

  // CA-5: action sheet buttons include all homes and "+ Nuevo hogar"
  it('should include all homes and "+ Nuevo hogar" in action sheet buttons', async () => {
    const homes = [makeHome('h1', 'Mi Casa'), makeHome('h2', 'Playa')];
    await setupWithHomes(homes, homes[0]);

    await component.openPicker();

    const callArgs: SheetConfig | undefined = actionSheetCtrlSpy.create.calls.mostRecent()?.args[0] as SheetConfig;
    expect(callArgs).toBeTruthy();
    const buttonTexts = (callArgs?.buttons ?? []).map(b => asButtonObj(b).text ?? '');
    expect(buttonTexts).toContain('Mi Casa');
    expect(buttonTexts).toContain('Playa');
    expect(buttonTexts).toContain('+ Nuevo hogar');
    expect(buttonTexts).toContain('Cancelar');
  });

  // RF-3 / CA-5: active home has checkmark icon
  it('should mark active home with checkmark icon', async () => {
    const homes = [makeHome('h1', 'Mi Casa'), makeHome('h2', 'Playa')];
    await setupWithHomes(homes, homes[0]);

    await component.openPicker();

    const callArgs: SheetConfig | undefined = actionSheetCtrlSpy.create.calls.mostRecent()?.args[0] as SheetConfig;
    expect(callArgs).toBeTruthy();
    const buttons = (callArgs?.buttons ?? []).map(b => asButtonObj(b));
    const activeButton = buttons.find(b => b.text === 'Mi Casa');
    expect(activeButton?.icon).toBe('checkmark-outline');
    const otherButton = buttons.find(b => b.text === 'Playa');
    expect(otherButton?.icon).toBe('home-outline');
  });

  // If homes is empty → opens create modal directly
  it('should open create modal directly when homes list is empty', async () => {
    await setupWithHomes([], null);

    await component.openPicker();

    expect(actionSheetCtrlSpy.create).not.toHaveBeenCalled();
    expect(modalCtrlSpy.create).toHaveBeenCalled();
  });

  // RF-4: selecting a home calls setActiveHome
  it('should call setActiveHome when home button handler is invoked', async () => {
    const homes = [makeHome('h1', 'Mi Casa'), makeHome('h2', 'Playa')];
    await setupWithHomes(homes, homes[0]);

    await component.openPicker();

    const callArgs: SheetConfig | undefined = actionSheetCtrlSpy.create.calls.mostRecent()?.args[0] as SheetConfig;
    expect(callArgs).toBeTruthy();
    const buttons = (callArgs?.buttons ?? []).map(b => asButtonObj(b));
    const playaButton = buttons.find(b => b.text === 'Playa');
    playaButton?.handler?.();

    expect(homeContextSpy.setActiveHome).toHaveBeenCalledWith('h2');
  });
});
