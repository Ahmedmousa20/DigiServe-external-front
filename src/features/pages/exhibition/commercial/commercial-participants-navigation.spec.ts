/// <reference types="node" />

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateModule } from '@ngx-translate/core';
import { StepDefinition, StepperApi } from '@shared/components/stepper';
import { FileUploadService } from '@shared/file-upload';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { CommercialComponent } from './commercial.component';
import { CommercialPreviewComponent } from './steps/commercial-preview/commercial-preview.component';

@Component({ template: '' })
class LaterStepComponent {
  stepper!: StepperApi;
}

describe('Commercial Exhibition Participants Data navigation', () => {
  const productMessage = 'VALIDATION.MIN_PRODUCTS_REQUIRED';
  const sponsorMessage = 'CONSUPMTION.MIN_SPONSORS_ONE';
  const messages = [
    productMessage,
    sponsorMessage,
    'CONSUPMTION.MIN_CO_EVENTS_REQUIRED',
    'CONSUMPTIVE.MIN_TARGET_ENTITIES_REQUIRED',
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CommercialComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: CommercialService, useValue: {} },
        { provide: ToastService, useValue: {} },
        { provide: FileUploadService, useValue: {} },
        { provide: CalendarAttachmentsService, useValue: {} },
      ],
    });
  });

  afterEach(() => TestBed.inject(MatDialog).closeAll());

  it('shows a missing sponsor inline after submit and accepts an empty list when No is selected', async () => {
    const fixture = TestBed.createComponent(CommercialComponent);
    const wizard = fixture.componentInstance;
    wizard.autoSaveKey = undefined;
    const participants = wizard.getStepById('commercial-event-preview')!;
    const host: { steps: ReadonlyArray<StepDefinition> } = wizard;
    host.steps = [
      participants,
      {
        id: 'commercial-order-summary',
        label: 'Summary',
        stepName: 'Step 8',
        component: LaterStepComponent,
        form: new FormGroup({}),
      },
    ];
    participants.form!.patchValue({
      internationalParticipantsCount: 10,
      localParticipantsCount: 10,
      hasEventSponsors: true,
      hasAccompanyingEvents: false,
      hasAssociatedLecturesOrWorkshops: false,
      commercialProduct: Array.from({ length: 4 }, (_, index) => ({
        productType: `Product ${index + 1}`,
        participationRate: 25,
      })),
      commercialTargetEntities: [{ id: 'companies', lookupEn: 'Companies' }],
    });
    fixture.detectChanges();
    const submitted = spyOn(wizard.stepperRef!.submit, 'emit');
    const page: HTMLElement = fixture.nativeElement;
    const render = async () => {
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const next = async () => {
      page.querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!.click();
      await render();
    };

    await render();
    await next();
    expect(page.querySelector('p-step[aria-current="step"]')?.textContent).toContain('Summary');
    expect(page.textContent).not.toContain(sponsorMessage);
    await next();
    await render();
    expect(submitted).not.toHaveBeenCalled();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    const question = page.querySelector('input[formcontrolname="hasEventSponsors"]')!.closest('.mb-6');
    expect(question?.textContent).toContain(sponsorMessage);

    question?.querySelector<HTMLInputElement>('input#static-radio-2')!.click();
    await render();
    expect(page.textContent).not.toContain(sponsorMessage);
    await next();
    await next();
    expect(submitted).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  for (const navigation of ['Next', 'step header']) {
    it(`allows five products totaling over 100% through ${navigation} and validates on submit`, async () => {
      const fixture = TestBed.createComponent(CommercialComponent);
      const wizard = fixture.componentInstance;
      wizard.autoSaveKey = undefined;
      const participants = wizard.getStepById('commercial-event-preview')!;
      // Keep all eight step definitions and the real participants UI; isolate the other steps.
      const host: { steps: ReadonlyArray<StepDefinition> } = wizard;
      host.steps = wizard.steps.map((definition) =>
        definition === participants
          ? definition
          : { ...definition, component: LaterStepComponent, form: new FormGroup({}) }
      );
      participants.form!.patchValue({
        internationalParticipantsCount: 10,
        localParticipantsCount: 10,
        hasEventSponsors: false,
        hasAccompanyingEvents: false,
        hasAssociatedLecturesOrWorkshops: false,
        commercialTargetEntities: [{ id: 'companies', lookupEn: 'Companies' }],
      });
      const page: HTMLElement = fixture.nativeElement;
      const next = () =>
        page.querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!.click();
      const step = (index: number) =>
        page.querySelectorAll<HTMLButtonElement>('p-step button')[index].click();
      const activeStep = () => page.querySelector('p-step[aria-current="step"]')?.textContent;
      const render = async () => {
        await fixture.whenStable();
        fixture.detectChanges();
      };
      fixture.detectChanges();
      await render();
      step(5);
      await render();

      const participantStep = fixture.debugElement.query(By.directive(CommercialPreviewComponent));
      const component: CommercialPreviewComponent = participantStep.componentInstance;
      for (const [index, rate] of [20, 20, 20, 20, 30].entries()) {
        component.entries.product.fields.setValue({
          productType: `Product ${index + 1}`,
          participationRate: rate,
        });
        participantStep.nativeElement.querySelector('button.black-btn').click();
        await render();
      }
      expect(component.commercialProduct.length).toBe(5);
      expect(component.totalParticipationRate).toBe(110);
      expect(
        participants.form!.get('commercialProduct')!.hasError('productsMaxAndTotal')
      ).toBeTrue();
      expect(
        Object.keys(participants.form!.controls).filter(
          (key) => participants.form!.get(key)!.invalid
        )
      ).toEqual(['commercialProduct']);

      for (const target of [6, 7]) {
        step(5);
        await render();
        if (navigation === 'Next') {
          next();
          await render();
          if (target === 7) next();
        } else {
          step(target);
        }
        await render();
        expect(activeStep()).toContain(wizard.steps[target].label);
        expect(document.querySelector('[role="dialog"]')).toBeNull();
      }

      // An earlier step must also be able to reach both later steps with the same invalid total.
      for (const target of [6, 7]) {
        step(4);
        await render();
        step(target);
        await render();
        expect(activeStep()).toContain(wizard.steps[target].label);
      }

      next();
      await render();
      await render();
      expect(activeStep()).toContain(participants.label);
      // Shown under the products section only, no popup (SS-3773)
      expect(document.querySelector('[role="dialog"]')).toBeNull();
      expect(page.textContent).toContain('VALIDATION.PRODUCTS_MAX_AND_TOTAL');

      if (navigation === 'Next') next();
      else step(7);
      await render();
      expect(activeStep()).toContain(wizard.steps[navigation === 'Next' ? 6 : 7].label);
      expect(document.querySelector('[role="dialog"]')).toBeNull();
    });

    it(`defers errors for all empty participant lists when using ${navigation}`, async () => {
      const fixture = TestBed.createComponent(CommercialComponent);
      const wizard = fixture.componentInstance;
      wizard.autoSaveKey = undefined;
      const participants = wizard.getStepById('commercial-event-preview')!;
      const host: { steps: ReadonlyArray<StepDefinition> } = wizard;
      host.steps = [
        participants,
        {
          id: 'commercial-attachments',
          label: 'Attachments',
          stepName: 'Step 2',
          component: LaterStepComponent,
        },
        {
          id: 'commercial-order-summary',
          label: 'Summary',
          stepName: 'Step 3',
          component: LaterStepComponent,
        },
      ];
      fixture.detectChanges();
      await fixture.whenStable();

      const page: HTMLElement = fixture.nativeElement;
      const next = () =>
        page.querySelector<HTMLButtonElement>('stepper-footer p-button:last-child button')!.click();
      const step = (index: number) =>
        page.querySelectorAll<HTMLButtonElement>('p-step button')[index].click();
      const activeStep = () => page.querySelector('p-step[aria-current="step"]')?.textContent;
      const dialog = () => document.querySelector('[role="dialog"]');
      const render = async () => {
        await fixture.whenStable();
        fixture.detectChanges();
      };

      participants.form!.get('commercialTargetEntities')!.markAsTouched();
      await render();
      for (const message of messages) expect(page.textContent).not.toContain(message);

      if (navigation === 'Next') {
        next();
        await render();
        expect(activeStep()).toContain('Attachments');
        expect(dialog()).toBeNull();
        next();
      } else {
        step(2);
      }
      await render();
      expect(activeStep()).toContain('Summary');
      expect(dialog()).toBeNull();

      next();
      await render();
      await render();
      expect(activeStep()).toContain(participants.label);
      // Every list error is inline under its own section, no popup (SS-3773)
      expect(dialog()).toBeNull();
      for (const message of messages) {
        expect(page.textContent).toContain(message);
      }
      const targetField = page.querySelector(
        'p-multiselect[formcontrolname="commercialTargetEntities"]'
      );
      expect(targetField?.parentElement?.nextElementSibling?.textContent).toContain(
        'CONSUMPTIVE.MIN_TARGET_ENTITIES_REQUIRED'
      );
      step(2);
      await render();
      step(0);
      await render();
      expect(activeStep()).toContain(participants.label);
      expect(dialog()).toBeNull();
      for (const message of messages) expect(page.textContent).not.toContain(message);
    });
  }
});
