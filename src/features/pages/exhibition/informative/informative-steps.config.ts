import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { CustomValidators } from '@shared/validators/custom-validators';
import { EventDetailsComponent } from './steps/event-details/event-details.component';
import { EventAttendanceComponent } from './steps/event-attendance/event-attendance.component';
import { EventDateComponent } from './steps/event-date/event-date.component';
import { EventOwnerDetailsComponent } from './steps/event-owner-details/event-owner-details.component';
import { EventPlaceDetailsComponent } from './steps/event-place-details/event-place-details.component';
import { OrderSummaryComponent } from './steps/order-summary/order-summary.component';
import { TranslateService } from '@ngx-translate/core';
import { AttachmentsStepComponentInformative } from './steps/attachments-step/attachments-step.component';
// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

// Factory function to create workshop steps with forms
export function createInformativeSteps(
  fb: FormBuilder,
  informative: Informative = new Informative(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'event-details',
      label: 'INFORMATIVE.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: EventDetailsComponent,
      requireValidForm: true,
      form: fb.group(informative.informativeMainData.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'event-attendance',
      label: 'INFORMATIVE.ATTENDEE_INFORMATION',
      stepName: 'STEPS_MARK.STEP_2',
      component: EventAttendanceComponent,
      requireValidForm: true,
      form: fb.group(informative.informativeAttendance.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'event-date',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_3',
      component: EventDateComponent,
      requireValidForm: true,
      form: fb.group(informative.informativeDate.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-owner-details',
      label: 'REQUEST_DEATAILS.EventOwner',
      stepName: 'STEPS_MARK.STEP_4',
      component: EventOwnerDetailsComponent,
      requireValidForm: true,
      form: fb.group(informative.informativeEventManager.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'event-location',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_5',
      component: EventPlaceDetailsComponent,
      requireValidForm: true,
      form: fb.group(informative.informativePlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'attachments',
      label: 'WORKSHOP.STEPS.ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_6',
      component: AttachmentsStepComponentInformative,
      requireValidForm: true,
      form: fb.group(informative.serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_7',
      component: OrderSummaryComponent,
      requireValidForm: true,
      form: fb.group(informative.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
