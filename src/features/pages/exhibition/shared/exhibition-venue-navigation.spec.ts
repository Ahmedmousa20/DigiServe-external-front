import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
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
import { of } from 'rxjs';
import { CommercialPlacementComponent } from '../commercial/steps/commercial-placement/commercial-placement.component';
import { ConsumptivePlacementComponent } from '../consumptive/steps/consumptive-placement/consumptive-placement.component';

@Component({ template: '' })
class LaterStepComponent {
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
  readonly form = new FormGroup({
    numberRegions: new FormControl(2),
    halls: new FormControl([{ id: 1, capacity: 100 }]),
  });
  steps: StepDefinition[] = [];
}

describe('Exhibition hall validation', () => {
  for (const { name, component, attendanceId } of [
    {
      name: 'Commercial',
      component: CommercialPlacementComponent,
      attendanceId: 'commercial-event-attendance',
    },
    {
      name: 'Consumptive',
      component: ConsumptivePlacementComponent,
      attendanceId: 'consumptive-event-attendance',
    },
  ]) {
    for (const { useNext, insufficientCapacity } of [
      { useNext: true, insufficientCapacity: false },
      { useNext: false, insufficientCapacity: false },
      { useNext: true, insufficientCapacity: true },
    ]) {
      it(`defers ${name} hall ${insufficientCapacity ? 'capacity' : 'count'} validation when using ${useNext ? 'Next' : 'a step header'}`, async () => {
        TestBed.configureTestingModule({
          imports: [VenueWizardComponent, TranslateModule.forRoot()],
          providers: [
            provideRouter([]),
            provideNoopAnimations(),
            { provide: EnumValueService, useValue: { getEnumValuesByFkEnumMain: () => of([]) } },
            { provide: InformativeService, useValue: {} },
            { provide: RegionService, useValue: {} },
            { provide: GlobalFileUploadService, useValue: {} },
            { provide: ToastService, useValue: {} },
          ],
        }).overrideComponent(component, {
          set: { template: '<app-validation-messages [control]="getControl(\'halls\')" />' },
        });

        const fixture = TestBed.createComponent(VenueWizardComponent);
        const { form } = fixture.componentInstance;
        const attendeeCount = insufficientCapacity ? 200 : 0;
        if (insufficientCapacity) form.controls.numberRegions.setValue(1);
        fixture.componentInstance.steps = [
          {
            id: attendanceId,
            label: 'Attendance',
            stepName: 'Step 2',
            component: LaterStepComponent,
            form: new FormGroup({
              localAttendeesNumber: new FormControl(attendeeCount),
              attendeesNumber: new FormControl(attendeeCount),
            }),
          },
          {
            id: 'venue',
            label: 'Host Venue',
            stepName: 'Step 5',
            component,
            form,
            requireValidForm: true,
          },
          {
            id: 'participants',
            label: 'Participants',
            stepName: 'Step 6',
            component: LaterStepComponent,
          },
          { id: 'summary', label: 'Summary', stepName: 'Step 8', component: LaterStepComponent },
        ];
        fixture.detectChanges();
        const render = async () => {
          await fixture.whenStable();
          fixture.detectChanges();
        };
        await render();

        const page: HTMLElement = fixture.nativeElement;
        const next = () =>
          page.querySelector<HTMLButtonElement>('stepper-footer p-button button')!.click();
        const activeStep = () => page.querySelector('p-step[aria-current="step"]')?.textContent;
        const step = (index: number) =>
          page.querySelectorAll<HTMLButtonElement>('p-step button')[index].click();
        const error = insufficientCapacity
          ? ValidationErrorKeyEnum.INSUFFICIENT_HALL_CAPACITY
          : ValidationErrorKeyEnum.HALLS_NOT_MATCH_ZONES;
        const message = insufficientCapacity
          ? 'INFORMATIVE.HALL_CAPACITY_LESS_THAN_ATTENDEES'
          : 'INFORMATIVE.HALLS_COUNT_MUST_MATCH_AREAS';
        step(1);
        await render();
        expect(form.controls.halls.hasError(error)).toBeTrue();
        if (useNext) {
          next();
          await render();
          expect(activeStep()).toContain('Participants');
        }
        step(3);
        await render();
        expect(activeStep()).toContain('Summary');
        expect(form.controls.halls.touched).toBeFalse();
        expect(page.textContent).not.toContain(message);

        next();
        await render();
        await render();
        expect(activeStep()).toContain('Host Venue');
        expect(page.textContent).toContain(message);
        expect(document.querySelector('[role="dialog"]')).toBeNull();

        if (insufficientCapacity) {
          fixture.ngZone!.run(() => {
            form.controls.halls.setValue([{ id: 1, capacity: attendeeCount }]);
          });
          fixture.detectChanges();
          await render();
          expect(form.controls.halls.hasError(error)).toBeFalse();
          expect(page.textContent).not.toContain(message);
        }
      });
    }
  }
});
