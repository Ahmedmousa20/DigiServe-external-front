/// <reference types="node" />

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateModule } from '@ngx-translate/core';
import { StepDefinition, StepperApi } from '@shared/components/stepper';
import { EventDetails } from '@shared/models/features/exhibition/informative/forms/informativeEventDetails';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { of } from 'rxjs';
import { InformativeComponent } from './informative.component';
import { EventDetailsComponent } from './steps/event-details/event-details.component';
import { EventPlaceDetailsComponent } from './steps/event-place-details/event-place-details.component';

@Component({ template: '<h2>Summary</h2>' })
class SummaryStubComponent {
  stepper!: StepperApi;
}

describe('Informative exhibition list validation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [InformativeComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: EnumValueService, useValue: { getEnumValuesByFkEnumMain: () => of([]) } },
        { provide: RegionService, useValue: {} },
        { provide: InformativeService, useValue: {} },
        { provide: GlobalFileUploadService, useValue: {} },
        { provide: ToastService, useValue: {} },
        { provide: CalendarAttachmentsService, useValue: {} },
      ],
    }).overrideComponent(EventPlaceDetailsComponent, {
      set: { template: '<app-validation-messages [control]="getControl(\'halls\')" />' },
    });
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  const lists = [
    {
      id: 'event-details',
      label: 'Event Data',
      component: EventDetailsComponent,
      createForm: () =>
        new FormBuilder().group({
          ...new EventDetails().buildForm(),
          nameEn: 'Informative exhibition',
          nameAr: 'معرض تعريفي',
          description: 'Event description',
          descriptionAr: 'وصف المعرض التعريفي',
          goals: 'Present services',
        }),
      control: 'productServiceType',
      error: 'required',
      message: 'CONSUMPTIVE.MIN_PRODUCTS_REQUIRED',
    },
    {
      id: 'event-location',
      label: 'Host Venue',
      component: EventPlaceDetailsComponent,
      createForm: () =>
        new FormGroup({
          numberRegions: new FormControl(2),
          halls: new FormControl([{ id: 1, capacity: 100 }]),
        }),
      control: 'halls',
      error: ValidationErrorKeyEnum.HALLS_NOT_MATCH_ZONES,
      message: 'INFORMATIVE.HALLS_COUNT_MUST_MATCH_AREAS',
    },
    {
      id: 'event-location',
      label: 'Host Venue',
      component: EventPlaceDetailsComponent,
      createForm: () =>
        new FormGroup({
          numberRegions: new FormControl(2),
          halls: new FormControl([]),
        }),
      control: 'halls',
      error: ValidationErrorKeyEnum.HALLS_TABLE_EMPTY,
      message: 'INFORMATIVE.AT_LEAST_ONE_HALL',
    },
  ];

  for (const list of lists) {
    for (const { action, selector } of [
      { action: 'Next', selector: 'stepper-footer p-button button' },
      { action: 'the step header', selector: 'p-step:nth-of-type(2) button' },
    ]) {
      it(`shows ${list.error} only on submit after advancing with ${action}`, async () => {
        const fixture = TestBed.createComponent(InformativeComponent);
        fixture.componentInstance.autoSaveKey = undefined;
        const form: FormGroup = list.createForm();
        const control = form.get(list.control)!;
        if (list.id === 'event-details') {
          control.setValue([{ name: 'Product', type: 'Product type', FkInformativeId: 1 }]);
        }
        const host: { steps: ReadonlyArray<StepDefinition> } = fixture.componentInstance;
        host.steps = [
          {
            id: list.id,
            label: list.label,
            stepName: 'Step 1',
            component: list.component,
            form,
            requireValidForm: true,
          },
          {
            id: 'order-summary',
            label: 'Summary',
            stepName: 'Step 2',
            component: SummaryStubComponent,
          },
        ];
        fixture.detectChanges();
        await fixture.whenStable();

        const page: HTMLElement = fixture.nativeElement;
        if (list.id === 'event-details') {
          page.querySelector<HTMLButtonElement>('button.delete-btn')!.click();
          await fixture.whenStable();
          fixture.detectChanges();
        }
        expect(control.hasError(list.error)).toBeTrue();
        expect(control.touched).toBeFalse();
        expect(page.textContent).not.toContain(list.message);

        page.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain('Summary');
        expect(document.querySelector('[role="dialog"]')).toBeNull();

        page.querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!.click();
        await fixture.whenStable();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain(
          list.label
        );
        expect(control.touched).toBeTrue();
        expect(page.textContent).toContain(list.message);
        expect(document.querySelector('[role="dialog"]')).toBeNull();

        page.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
        fixture.detectChanges();
        page.querySelector<HTMLButtonElement>('p-step:first-of-type button')!.click();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain(
          list.label
        );
        expect(control.hasError(list.error)).toBeTrue();
        expect(page.textContent).not.toContain(list.message);
        expect(document.querySelector('[role="dialog"]')).toBeNull();
      });
    }
  }
});
