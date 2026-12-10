import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AbstractControl, FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { MAIN_ENUM } from '@core/enums/main-enum';
import { EnumValueService } from '@core/services/enum-value/enum-value.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateModule } from '@ngx-translate/core';
import {
  ConfigStepperComponent,
  StepDefinition,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { FileUploadService } from '@shared/file-upload';
import { SharedSummitEventPlace } from '@shared/models/features/summit/summit-shared-model/summit-shared-event-place';
import { of } from 'rxjs';
import { SummitPlacementComponent } from './summit-placement-step.component';

@Component({ template: '' })
class OtherStepComponent {
  stepper!: StepperApi;
}

@Component({
  imports: [ConfigStepperComponent, StepperFooterComponent],
  template: `
    <config-stepper #stepper [steps]="steps" [deferValidation]="true" deferValidationMode="full">
      <stepper-footer stepper-footer [showPrevious]="false" (next)="stepper.next()" />
    </config-stepper>
  `,
})
class VenueWizardComponent {
  readonly form = inject(FormBuilder).group(new SharedSummitEventPlace().buildForm());
  readonly steps: StepDefinition[] = [
    {
      id: 'event-location',
      label: 'Venue',
      stepName: 'Step 5',
      component: SummitPlacementComponent,
      form: this.form,
      requireValidForm: true,
    },
    {
      id: 'event-participation',
      label: 'Participation',
      stepName: 'Step 6',
      component: OtherStepComponent,
    },
    { id: 'event-speakers', label: 'Speakers', stepName: 'Step 7', component: OtherStepComponent },
    {
      id: 'event-attachments',
      label: 'Attachments',
      stepName: 'Step 8',
      component: OtherStepComponent,
    },
    { id: 'order-summary', label: 'Summary', stepName: 'Step 9', component: OtherStepComponent },
  ];
}

describe('Conference Host Venue navigation', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VenueWizardComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: EnumValueService,
          useValue: {
            getEnumValuesByFkEnumMain: (id: MAIN_ENUM) =>
              of(id === MAIN_ENUM.PERMENANT
                ? [{ id: '1', name: 'Permanent' }]
                : [{ id: '2', name: 'Temporary' }]),
          },
        },
        { provide: RegionService, useValue: {} },
        { provide: InformativeService, useValue: {} },
        { provide: GlobalFileUploadService, useValue: {} },
        { provide: FileUploadService, useValue: {} },
        { provide: ToastService, useValue: {} },
      ],
    });
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  for (const category of [null, '1', '2']) {
    for (const useNext of [false, true]) {
      it(`defers required venue fields for category ${category ?? 'unset'} via ${useNext ? 'Next' : 'step headers'}`, async () => {
        const fixture = TestBed.createComponent(VenueWizardComponent);
        const page: HTMLElement = fixture.nativeElement;
        const form = fixture.componentInstance.form;
        const render = async () => {
          await fixture.whenStable();
          fixture.detectChanges();
        };
        fixture.detectChanges();
        await render();

        if (category) {
          const venue: SummitPlacementComponent = fixture.debugElement.query(
            By.directive(SummitPlacementComponent)
          ).componentInstance;
          venue.onLocationCategoryChange({ value: category });
        }
        // A field can become touched on blur without a submit attempt.
        form.get(category ? 'fkRegionId' : 'fkLocationCategoryId')!.markAsTouched();
        await render();
        await render();

        const visibleError = () =>
          Array.from(page.querySelectorAll<HTMLElement>('.validation-message')).find(
            (message) => message.getClientRects().length > 0
          );
        const activeStep = () => page.querySelector('p-step[aria-current="step"]')?.textContent;
        const clickNext = () =>
          page
            .querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!
            .click();
        const clickStep = (index: number) =>
          page.querySelectorAll<HTMLButtonElement>('p-step button')[index].click();
        expect(visibleError()).toBeUndefined();

        if (useNext) {
          clickNext();
          await render();
          expect(activeStep()).toContain('Participation');
          expect(document.querySelector('[role="dialog"]')).toBeNull();
        }
        clickStep(4);
        await render();
        expect(activeStep()).toContain('Summary');
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        clickNext();
        await render();
        await render();

        expect(activeStep()).toContain('Venue');
        if (!category) {
          expect(visibleError()?.textContent).toContain('COMMON.REQUIRED_FIELD');
          return;
        }
        const fieldMessage = (name: string) =>
          page.querySelector(`app-generic-select[controlname="${name}"]`)?.parentElement
            ?.querySelector('.validation-message')?.textContent;
        expect(fieldMessage('fkRegionId')).toContain('COMMON.REGION_IS_REQUIRED');
        expect(fieldMessage('fkCityId')).toContain('COMMON.CITY_ID_IS_REQUIRED');
        const hallMessage = () =>
          Array.from(page.querySelectorAll('.validation-message')).find((message) =>
            message.textContent?.includes('COMMON.HALL_ID_REQUIRED')
          );
        if (category === '1') {
          expect(form.get('halls')?.hasError('required')).toBeTrue();
          expect(hallMessage()?.parentElement?.parentElement?.querySelector('app-generic-select'))
            .toBeTruthy();
        } else {
          expect(form.get('halls')?.hasError('required')).toBeFalse();
          expect(hallMessage()).toBeUndefined();
        }
        expect(document.querySelector('[role="dialog"]')).toBeNull();
      });
    }
  }

  it('shows a halls count mismatch under the hall dropdown on submit, without a popup', async () => {
    const fixture = TestBed.createComponent(VenueWizardComponent);
    const page: HTMLElement = fixture.nativeElement;
    const form = fixture.componentInstance.form;
    const render = async () => {
      await fixture.whenStable();
      fixture.detectChanges();
    };
    fixture.detectChanges();
    await render();

    const venue: SummitPlacementComponent = fixture.debugElement.query(
      By.directive(SummitPlacementComponent)
    ).componentInstance;
    venue.onLocationCategoryChange({ value: '1' }); // permanent
    form.get('numberRegions')!.setValue(2);
    (form.get('halls') as AbstractControl).setValue([{ id: 1, capacity: 10 }]);
    await render();

    const mismatchMessage = () =>
      Array.from(page.querySelectorAll<HTMLElement>('.validation-message')).find((message) =>
        message.textContent?.includes('INFORMATIVE.HALLS_COUNT_MUST_MATCH_AREAS')
      );
    expect(form.get('halls')!.hasError('hallsCountMismatch')).toBeTrue();
    expect(mismatchMessage()).toBeUndefined(); // not before a submit attempt

    page.querySelectorAll<HTMLButtonElement>('p-step button')[4].click();
    await render();
    page.querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!.click();
    await render();
    await render();

    expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain('Venue');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(mismatchMessage()).toBeDefined();

    const activeVenue: SummitPlacementComponent = fixture.debugElement.query(
      By.directive(SummitPlacementComponent)
    ).componentInstance;
    activeVenue.halls = [{ id: 2, capacity: 10, totalArea: 10, fKHallId: 2, fKInformativeId: 0 }];
    activeVenue.hallPicker.setValue(2);
    expect((form.get('halls') as AbstractControl).value).toEqual([{ id: 1, capacity: 10 }]);
    page.querySelector<HTMLButtonElement>('button.black-btn')!.click();
    await render();
    expect(form.get('halls')?.hasError('hallsCountMismatch')).toBeFalse();
    expect(mismatchMessage()).toBeUndefined();
  });
});
