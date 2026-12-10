/// <reference types="node" />

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { SYSTEM_SETTING_ENUM } from '@core/enums/system-setting-enum';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { StepDefinition, StepperApi } from '@shared/components/stepper';
import { ConsumptiveEventDate } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-date';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { ConsumptiveComponent } from '../../consumptive.component';
import { consumptivePeriodOrderValidator } from '../../consumptive-period-order.validator';
import { ConsumptiveModificationDateComponent } from '../../consumptive-modification/steps/consumptive-modify-date/consumptive-modify-date.component';
import { ConsumptiveDateComponent } from './consumptive-date.component';

const dateOrderMessage = 'يجب أن يكون تاريخ البدء قبل تاريخ الانتهاء';
const existingPeriod = {
  issueDateGregorian: '2027-04-12T00:00:00',
  dueDateGregorian: '2027-04-15T00:00:00',
};
const dateLookups = {
  consumptiveSettings: [
    { key: SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START, value: 0 },
    { key: SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE, value: 28 },
  ],
  paymentFees: { new: 1000 },
};

for (const { name, component } of [
  { name: 'Consumptive request', component: ConsumptiveDateComponent },
  { name: 'Consumptive Edit Request', component: ConsumptiveModificationDateComponent },
]) {
  describe(`${name} event periods`, () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [component, TranslateModule.forRoot()],
        providers: [
          provideNoopAnimations(),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                data: { list: dateLookups },
              },
            },
          },
        ],
      });
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('ar', {
        COMMON: { START_BEFORE_END: dateOrderMessage },
      });
      translate.use('ar').subscribe();
    });

    afterEach(() => TestBed.inject(MatDialog).closeAll());

    async function renderDates(periods = [existingPeriod]) {
      const fixture = TestBed.createComponent<
        ConsumptiveDateComponent | ConsumptiveModificationDateComponent
      >(component);
      const model = new ConsumptiveEventDate();
      model.consumptiveDates = [...periods];
      model.totalDays = 4;
      fixture.componentInstance.form = TestBed.inject(FormBuilder).group(model.buildForm(), {
        validators: consumptivePeriodOrderValidator,
      });
      fixture.detectChanges();
      await fixture.whenStable();
      return fixture;
    }

    for (const endDay of [16, 18]) {
      it(`handles a period ending on April ${endDay} when it starts on April 18`, async () => {
        const fixture = await renderDates();
        const component = fixture.componentInstance;
        const form = component.form;
        const page: HTMLElement = fixture.nativeElement;
        const addButton = Array.from(page.querySelectorAll<HTMLButtonElement>('button')).find(
          (button) => button.textContent?.includes('CONSUPMTION.ADD')
        )!;
        const endDate = new Date(2027, 3, endDay);
        const endInput = page.querySelector<HTMLInputElement>(
          'p-datepicker[formcontrolname="dueDateGregorianForConsumptiveDates"] input'
        )!;
        form.get('dueDateGregorianForConsumptiveDates')?.setValue(endDate);
        fixture.detectChanges();
        const displayedEnd = endInput.value;
        expect(displayedEnd).toBeTruthy();
        form.get('issueDateGregorianForConsumptiveDates')?.setValue(new Date(2027, 3, 18));
        fixture.detectChanges();

        const added = endDay === 18;
        expect(form.get('dueDateGregorianForConsumptiveDates')?.value).toEqual(endDate);
        expect(endInput.value).toBe(displayedEnd);
        expect(form.hasError('reversedPendingPeriod')).toBe(!added);
        expect(page.textContent?.includes(dateOrderMessage)).toBe(!added);

        const totalPayment = form.get('totalPaymentValue')?.value;
        const disabledDates = [...component.disabledConsumptiveDates];
        addButton.click();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(page.querySelectorAll('p-table tbody tr').length).toBe(added ? 2 : 1);
        expect(component.totalDaysOfConsumptiveDatesSelected).toBe(added ? 5 : 4);
        expect(form.get('totalDays')?.value).toBe(added ? 5 : 4);
        const dialog = document.querySelector('[role="dialog"]');
        if (added) {
          expect(dialog).toBeNull();
        } else {
          expect(form.get('consumptiveDates')?.value).toEqual([existingPeriod]);
          expect(form.get('totalPaymentValue')?.value).toBe(totalPayment);
          expect(component.disabledConsumptiveDates).toEqual(disabledDates);
          expect(dialog?.textContent).toContain(dateOrderMessage);

          form.get('dueDateGregorianForConsumptiveDates')?.setValue(new Date(2027, 3, 19));
          fixture.detectChanges();
          expect(form.hasError('reversedPendingPeriod')).toBeFalse();
          expect(page.textContent).not.toContain(dateOrderMessage);
        }
      });
    }

    it('rejects a reversed period already stored on the request', async () => {
      const fixture = await renderDates([
        existingPeriod,
        { issueDateGregorian: '2027-04-18T00:00:00', dueDateGregorian: '2027-04-16T00:00:00' },
      ]);

      expect(fixture.componentInstance.form.hasError('reversedSavedPeriod')).toBeTrue();
      expect(fixture.componentInstance.totalDaysOfConsumptiveDatesSelected).toBe(4);
      expect(await fixture.componentInstance.beforeNext()).toBeFalse();
      await fixture.whenStable();
      expect(document.querySelector('[role="dialog"]')?.textContent).toContain(dateOrderMessage);
    });
  });
}

@Component({ template: '' })
class LaterStepComponent {
  stepper!: StepperApi;
}

describe('Consumptive new request period count', () => {
  for (const periodCount of [0, 1]) {
    for (const useNext of [true, false]) {
      it(`defers validation for ${periodCount} periods when using ${useNext ? 'Next' : 'the stepper'}`, async () => {
        TestBed.configureTestingModule({
          imports: [ConsumptiveComponent, TranslateModule.forRoot()],
          providers: [
            provideRouter([]),
            provideNoopAnimations(),
            { provide: ConsumptiveService, useValue: {} },
            { provide: ToastService, useValue: {} },
            { provide: CalendarAttachmentsService, useValue: {} },
          ],
        });
        TestBed.inject(ActivatedRoute).snapshot.data = { list: dateLookups };

        const fixture = TestBed.createComponent(ConsumptiveComponent);
        const wizard = fixture.componentInstance;
        wizard.autoSaveKey = undefined;
        const dateStep = wizard.getStepById('consumptive-event-date')!;
        const form = dateStep.form!;
        const periodDate = new Date();
        periodDate.setDate(periodDate.getDate() + 7);
        form.patchValue({
          isEventHeldOnSeparateDays: true,
          consumptiveDates: Array.from({ length: periodCount }, () => ({
            issueDateGregorian: periodDate,
            dueDateGregorian: periodDate,
          })),
          timeFrom: new Date(2027, 3, 12, 9),
          timeTo: new Date(2027, 3, 12, 17),
        });
        const host: { steps: ReadonlyArray<StepDefinition> } = wizard;
        host.steps = [
          dateStep,
          {
            id: 'owner',
            label: 'Owner and Staff',
            stepName: 'Step 4',
            component: LaterStepComponent,
          },
          {
            id: 'consumptive-order-summary',
            label: 'Summary',
            stepName: 'Step 8',
            component: LaterStepComponent,
          },
        ];

        const render = async () => {
          fixture.detectChanges();
          await fixture.whenStable();
          fixture.detectChanges();
        };
        await render();
        const page: HTMLElement = fixture.nativeElement;
        const next = () =>
          page
            .querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!
            .click();
        const activeStep = () => page.querySelector('p-step[aria-current="step"]')?.textContent;
        const periods = form.get('consumptiveDates')!;
        const message = periodCount
          ? 'CONSUMPTIVE.MIN_TWO_PERIODS_REQUIRED'
          : 'CONSUPMTION.MUST_ADD_EVENT_DAYS';

        expect(page.textContent).not.toContain(message);
        if (useNext) {
          next();
          await render();
          expect(activeStep()).toContain('Owner and Staff');
        }
        page.querySelector<HTMLButtonElement>('p-step:nth-of-type(3) button')!.click();
        await render();
        expect(activeStep()).toContain('Summary');
        expect(periods.touched).toBeFalse();
        expect(periods.value.length).toBe(periodCount);
        expect(document.querySelector('[role="dialog"]')).toBeNull();

        next();
        await render();
        expect(activeStep()).toContain(dateStep.label);
        expect(
          Array.from(page.querySelectorAll('[role="alert"]')).map((el) => el.textContent?.trim())
        ).toContain(message);
        expect(document.querySelector('[role="dialog"]')).toBeNull();
      });
    }
  }
});
