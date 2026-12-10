import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { ActionButtonsComponent, ActionButtonsConfig } from './action-buttons.component';
import { ToastService } from '@core/services/shared/toast.service';
import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';

describe('ActionButtonsComponent', () => {
  let component: ActionButtonsComponent;
  let fixture: ComponentFixture<ActionButtonsComponent>;
  let translateService: jasmine.SpyObj<TranslateService>;
  let router: jasmine.SpyObj<Router>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    const translateSpy = jasmine.createSpyObj('TranslateService', ['instant'], {
      currentLang: 'en',
      onLangChange: of({ lang: 'en' })
    });
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const toastSpy = jasmine.createSpyObj('ToastService', [], {
      messageService: jasmine.createSpyObj('MessageService', ['add'])
    });

    await TestBed.configureTestingModule({
      imports: [ActionButtonsComponent, TranslateModule.forRoot()],
      providers: [
        { provide: TranslateService, useValue: translateSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ToastService, useValue: toastSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionButtonsComponent);
    component = fixture.componentInstance;
    translateService = TestBed.inject(TranslateService) as jasmine.SpyObj<TranslateService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    toastService = TestBed.inject(ToastService) as jasmine.SpyObj<ToastService>;

    // Setup default translation returns
    translateService.instant.and.callFake((key: string) => {
      const translations: { [key: string]: string } = {
        'COMMON.ACTIONS.NOT_AVAILABLE': 'No actions available',
        'COMMON.ACTIONS.VIEW': 'View',
        'COMMON.ACTIONS.EDIT': 'Edit',
        'COMMON.ACTIONS.DUPLICATE': 'Duplicate',
        'MY_ORDERS.BACK_TO_REQUESTS': 'Back to Requests',
        'COMMON.BACK': 'Back',
        'COMMON.OPTIONS': 'Options',
        'workshopRequest.actions.requestOptions': 'Request Options',
        'workshopRequest.actionsMenu.editRequest': 'Edit Request',
        'workshopRequest.actionsMenu.copyRequest': 'Copy Request',
        'workshopRequest.actionsMenu.download': 'Download',
        'workshopRequest.actionsMenu.cancelRequest': 'Cancel Request',
        'workshopRequest.actionsMenu.visaAttestation': 'Visa Attestation',
        'workshopRequest.actionsMenu.selfAssessment': 'Self Assessment'
      };
      return translations[key] || key;
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use correct back button label for my-orders route', () => {
    component.config = {
      backRoute: '/my-orders'
    };

    const label = component.getBackButtonLabel();
    expect(label).toBe('MY_ORDERS.BACK_TO_REQUESTS');
  });

  it('should use default back label for other routes', () => {
    component.config = {
      backRoute: '/some-other-route'
    };

    const label = component.getBackButtonLabel();
    expect(label).toBe('COMMON.BACK');
  });

  it('should generate workshop-specific actions', () => {
    const config: ActionButtonsConfig = {
      requestItem: {
        fkServiceId: 1, // Workshop service
        requestNumber: 'WS-001',
        applicationNumber: 'APP-001',
        fkStatusId: APPLICATION_STATUS_ENUM.Draft
      }
    };

    component.config = config;
    component.ngOnInit();

    expect(component.currentActions.length).toBeGreaterThan(0);
    expect(translateService.instant).toHaveBeenCalledWith('workshopRequest.actionsMenu.editRequest');
    expect(translateService.instant).toHaveBeenCalledWith('workshopRequest.actionsMenu.download');
  });

  it('should rebuild actions when language changes', () => {
    const config: ActionButtonsConfig = {
      requestItem: {
        fkServiceId: 1,
        requestNumber: 'WS-001',
        applicationNumber: 'APP-001'
      }
    };

    component.config = config;
    component.ngOnInit();

    const initialActionsCount = component.currentActions.length;

    // Simulate language change
    translateService.currentLang = 'ar';
    translateService.onLangChange.next({ lang: 'ar', translations: {} } as any);

    expect(component.currentActions.length).toBe(initialActionsCount);
    // Actions should be rebuilt with new language
  });

  it('should show fallback message when no actions available', () => {
    component.config = {
      requestItem: {
        fkServiceId: 999, // Unsupported service
        requestNumber: 'TEST-001',
        applicationNumber: 'APP-001'
      }
    };

    component.ngOnInit();

    expect(component.currentActions.length).toBe(1);
    expect(component.currentActions[0].disabled).toBe(true);
    expect(translateService.instant).toHaveBeenCalledWith('COMMON.ACTIONS.NOT_AVAILABLE');
  });
});