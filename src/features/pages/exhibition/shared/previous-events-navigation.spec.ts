/// <reference types="node" />

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { CategoryService } from '@core/services/category/category.service';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { GroupService } from '@core/services/group/group.service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateModule } from '@ngx-translate/core';
import { StepDefinition, StepperApi } from '@shared/components/stepper';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { of } from 'rxjs';
import { CommercialComponent } from '../commercial/commercial.component';
import { ConsumptiveComponent } from '../consumptive/consumptive.component';

@Component({ template: '' })
class SummaryStubComponent {
  stepper!: StepperApi;
}

describe('Exhibition previous event counts', () => {
  for (const { service, component } of [
    { service: 'commercial', component: CommercialComponent },
    { service: 'consumptive', component: ConsumptiveComponent },
  ]) {
    const scenarios: {
      name: string;
      occurrences: number | null;
      mismatch?: 'local' | 'international';
      header?: boolean;
    }[] = [
      { name: 'city mismatch via Next', occurrences: 2, mismatch: 'local' },
      {
        name: 'city mismatch via the Summary header',
        occurrences: 0,
        mismatch: 'local',
        header: true,
      },
      { name: 'blank occurrence counts', occurrences: null },
    ];
    if (service === 'commercial') {
      scenarios.push({
        name: 'country mismatch only',
        occurrences: null,
        mismatch: 'international',
      });
    }

    for (const { name, occurrences, mismatch, header } of scenarios) {
      it(`validates ${service} ${name} on submission`, async () => {
        TestBed.configureTestingModule({
          imports: [component, TranslateModule.forRoot()],
          providers: [
            provideHttpClient(),
            provideHttpClientTesting(),
            provideRouter([]),
            provideNoopAnimations(),
            { provide: CommercialService, useValue: {} },
            { provide: ConsumptiveService, useValue: {} },
            { provide: EconomicSectionService, useValue: {} },
            { provide: GroupService, useValue: { getGroupingBySectionId: () => of([]) } },
            { provide: CategoryService, useValue: { getCategoryByGroupId: () => of([]) } },
            { provide: ToastService, useValue: {} },
            { provide: CalendarAttachmentsService, useValue: {} },
          ],
        });

        const fixture = TestBed.createComponent<CommercialComponent | ConsumptiveComponent>(
          component
        );
        const wizard = fixture.componentInstance;
        wizard.autoSaveKey = undefined;
        const eventStep = wizard.getStepById(`${service}-event-details`)!;
        const form = eventStep.form!;
        form.patchValue({
          isRepeated: true,
          nameEn: 'Exhibition name',
          nameAr: 'اسم المعرض',
          description: 'Event description',
          descriptionAr: 'وصف المعرض',
          goals: 'Exhibition goals',
          vision: 'Exhibition vision',
          message: 'Exhibition message',
          website: 'example.com',
          fkEconomicSectionId: 1,
          fkClassificationGroupId: 1,
          fkCategoryId: 1,
          consumptiveMediaCoverageLevels: [{ id: 1 }],
          eventLocalOccurrencesPerYear: occurrences,
          eventUInternationalOccurrencesPerYear: mismatch === 'international' ? 2 : null,
          commercialInternationalPreviousEventLocation:
            mismatch === 'international' ? [{ fkcountryId: 1 }] : [],
          [`${service}LocalPreviousEventLocation`]: mismatch === 'local' ? [{ fkcityId: 1 }] : [],
        });
        const host: { steps: ReadonlyArray<StepDefinition> } = wizard;
        host.steps = [
          eventStep,
          {
            id: `${service}-order-summary`,
            label: 'Summary',
            stepName: 'Step 8',
            component: SummaryStubComponent,
            form: new FormGroup({}),
          },
        ];
        fixture.detectChanges();
        await fixture.whenStable();
        const submitted = spyOn(wizard.stepperRef!.submit, 'emit');

        const page: HTMLElement = fixture.nativeElement;
        const question = Array.from(page.querySelectorAll('h4')).find((heading) =>
          heading.textContent?.includes('COMMERCIAL.IS_REPEATED_QUESTION')
        );
        const message =
          mismatch === 'international'
            ? 'VALIDATION.COUNTRIES_COUNT_NOT_MATCH_EVENT_REPEAT'
            : 'VALIDATION.CITIES_COUNT_NOT_MATCH_EVENT_REPEAT';
        expect(form.errors).toEqual(
          mismatch ? { [`${mismatch}PreviousEventsCountMismatch`]: true } : null
        );
        for (const control of Object.values(form.controls)) {
          expect(control.valid).toBeTrue();
        }
        expect(question?.parentElement?.textContent).not.toContain(message);

        const actionSelector = 'stepper-footer p-button:last-child button';
        const selector = header ? 'p-step:nth-of-type(2) button' : actionSelector;
        page.querySelector<HTMLButtonElement>(selector)!.click();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain('Summary');
        expect(document.querySelector('[role="dialog"]')).toBeNull();

        page.querySelector<HTMLButtonElement>(actionSelector)!.click();
        await fixture.whenStable();
        fixture.detectChanges();
        if (!mismatch) {
          expect(submitted).toHaveBeenCalledTimes(1);
          expect(document.querySelector('[role="dialog"]')).toBeNull();
          return;
        }
        expect(submitted).not.toHaveBeenCalled();
        const error = Array.from(page.querySelectorAll('[role="alert"]')).find((element) =>
          element.textContent?.includes(message)
        );
        expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain(
          eventStep.label
        );
        expect(error?.parentElement?.textContent).toContain('COMMERCIAL.IS_REPEATED_QUESTION');
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        expect(page.querySelector('button.delete-btn')).not.toBeNull();
      });
    }
  }
});
