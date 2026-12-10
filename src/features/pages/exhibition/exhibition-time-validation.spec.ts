import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { SYSTEM_SETTING_ENUM } from '@core/enums/system-setting-enum';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ConfigStepperComponent } from '@shared/components/stepper';
import { ConsumptiveEventDate } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-date';
import { MessageService } from 'primeng/api';
import { CommercialDateComponent } from './commercial/steps/commercial-date/commercial-date.component';
import { ConsumptiveDateComponent } from './consumptive/steps/consumptive-date/consumptive-date.component';
import { EventDateComponent } from './informative/steps/event-date/event-date.component';

@Component({ template: '' })
class SummaryStepComponent {
  form!: FormGroup;
}

describe('Exhibition submission with an invalid To Time', () => {
  const timeError = 'يجب ان يكون موعد (الي) اكبر من موعد (من)';
  const settings = [
    { key: SYSTEM_SETTING_ENUM.DAYS_BEFORE_EVENT_START, value: 0 },
    { key: SYSTEM_SETTING_ENUM.DAYS_EVENT_WILL_CONTINUE, value: 28 },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ConfigStepperComponent, TranslateModule.forRoot()],
      providers: [
        provideNoopAnimations(),
        MessageService,
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                list: {
                  commercialSettings: settings,
                  consumptiveSettings: settings,
                  informativeSettings: settings,
                  paymentFees: { new: 1000 },
                },
              },
            },
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('ar', { COMMON: { TIME_TO_MUST_BE_AFTER_FROM: timeError } });
    translate.use('ar').subscribe();
  });

  for (const DateStep of [CommercialDateComponent, ConsumptiveDateComponent, EventDateComponent]) {
    for (const endHour of [9, 10]) {
      it(`${DateStep.name} keeps the picker closed on submit when To Time is ${endHour}:00`, async () => {
        const day = new Date();
        day.setDate(day.getDate() + 10);
        day.setHours(0, 0, 0, 0);
        const date = new ConsumptiveEventDate();
        date.issueDateGregorian = day;
        date.dueDateGregorian = day;
        date.issueDateHijri = '1448-07-12';
        date.dueDateHijri = '1448-07-12';
        date.timeFrom = new Date(day);
        date.timeFrom.setHours(10);
        date.timeTo = new Date(day);
        date.timeTo.setHours(endHour);
        date.isEventHeldOnSeparateDays = false;

        const fb = TestBed.inject(FormBuilder);
        const form = fb.group(date.buildForm());
        const fixture = TestBed.createComponent(ConfigStepperComponent);
        fixture.componentRef.setInput('steps', [
          { id: 'date', label: 'Event Date', component: DateStep, form, requireValidForm: true },
          { id: 'summary', label: 'Summary', component: SummaryStepComponent, form: fb.group({}) },
        ]);
        fixture.componentRef.setInput('startAt', 'summary');
        fixture.componentRef.setInput('deferValidation', true);
        fixture.componentRef.setInput('deferValidationMode', 'full');
        const stepper = fixture.componentInstance;
        const submitted = jasmine.createSpy('submit');
        stepper.submit.subscribe(submitted);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(stepper.getCurrentStep()?.id).toBe('summary');

        stepper.next();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(submitted).not.toHaveBeenCalled();
        expect(stepper.getCurrentStep()?.id).toBe('date');
        expect(form.get('timeTo')?.hasError('timeToNotAfterFrom')).toBeTrue();
        const page: HTMLElement = fixture.nativeElement;
        const picker = page.querySelector('p-datepicker[formcontrolname="timeTo"]')!;
        const input = picker.querySelector('input')!;
        const message = page.querySelector('#event-time-to-error')!;

        // The stepper schedules focus after rendering and the validation component debounces errors.
        const deadline = Date.now() + 1500;
        while (!message.textContent?.includes(timeError) && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 20));
          fixture.detectChanges();
        }

        expect(message.textContent).toContain(timeError);
        expect(document.activeElement).toBe(picker);
        expect(input.tabIndex).toBe(0);
        expect(input.getAttribute('aria-expanded')).toBe('false');

        input.focus();
        fixture.detectChanges();
        expect(input.getAttribute('aria-expanded')).toBe('true');
      });
    }
  }
});
