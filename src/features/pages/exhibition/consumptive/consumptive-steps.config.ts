import { FormBuilder, Validators } from '@angular/forms';
import { previousEventsCountValidator } from '../shared/previous-events-count.validator';
import { consumptivePeriodOrderValidator } from './consumptive-period-order.validator';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { CustomValidators } from '@shared/validators/custom-validators';
import { TranslateService } from '@ngx-translate/core';
import {
  AttachmentsStepComponentInformative,
  EventAttendanceComponent,
  EventDateComponent,
  EventDetailsComponent,
  EventOwnerDetailsComponent,
  EventPlaceDetailsComponent,
  OrderSummaryComponent,
} from '../informative';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';

import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ConsumptiveForumTypeAndAddressComponent } from '@features/pages/forum/consumptive-fourm/consumptive-forum-type-and-address/consumptive-forum-type-and-address.component';
import { ConsumptiveAttendanceComponent } from './steps/consumptive-attendance/consumptive-attendance.component';
import { ConsumptiveDateComponent } from './steps/consumptive-date/consumptive-date.component';
import { ConsumptiveOwnerComponent } from './steps/consumptive-owner/consumptive-owner.component';
import { ConsumptivePlacementComponent } from './steps/consumptive-placement/consumptive-placement.component';
import { ConsumptivePreviewComponent } from './consumptive-preview/consumptive-preview.component';
import { ConsumptiveEventAttachmentsComponent } from './steps/consumptive-event-attachments/consumptive-event-attachments.component';
import { ConsumptiveSummaryComponent } from './steps/consumptive-summary/consumptive-summary.component';
import { ConsumptiveCategoryAndTitleComponent } from './steps/consumptive-category-and-title/consumptive-category-and-title.component';
import { ConsumptiveExhibitionParticipantsComponent } from './steps/consumptive-participants/consumptive-participants.component';

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

// Factory function to create workshop steps with forms
export function createConsumptiveSteps(
  fb: FormBuilder,
  consumptive: Consumptive = new Consumptive(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'consumptive-event-details',
      label: 'INFORMATIVE.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: ConsumptiveCategoryAndTitleComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptiveClassificationAndTitle.buildForm(), {
        validators: previousEventsCountValidator(
          'eventLocalOccurrencesPerYear',
          'consumptiveLocalPreviousEventLocation',
          'localPreviousEventsCountMismatch'
        ),
      }),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'consumptive-event-attendance',
      label: 'INFORMATIVE.ATTENDEE_INFORMATION',
      stepName: 'STEPS_MARK.STEP_2',
      component: ConsumptiveAttendanceComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptiveAttendance.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'consumptive-event-date',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_3',
      component: ConsumptiveDateComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptiveDate.buildForm(), {
        validators: [
          consumptivePeriodOrderValidator,
          (form) => {
            if (form.get('isEventHeldOnSeparateDays')?.value !== true) return null;
            const periods = form.get('consumptiveDates')?.value;
            const count = Array.isArray(periods) ? periods.length : 0;
            if (count === 0) return { consumptivePeriodsRequired: true };
            if (count === 1) return { consumptivePeriodsMinimum: true };
            return null;
          },
        ],
      }),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'consumptive-event-owner-details',
      label: 'CONSUMPTIVE.OWNERS_AND_EMPLOYEES',
      stepName: 'STEPS_MARK.STEP_4',
      component: ConsumptiveOwnerComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptiveOwnerAndStaff.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'consumptive-event-location',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_5',
      component: ConsumptivePlacementComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptivePlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'consumptive-event-preview',
      label: 'CONSUPMTION.PARTICIPANTS_COUNT',
      stepName: 'STEPS_MARK.STEP_6',
      component: ConsumptiveExhibitionParticipantsComponent,
      requireValidForm: true,
      form: fb.group(consumptive.consumptiveParticipantsData.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'consumptive-attachments',
      label: 'FILE_UPLOAD.ARIA.SUPPORTING_ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_7',
      component: ConsumptiveEventAttachmentsComponent,
      requireValidForm: true,
      form: fb.group(consumptive.serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'consumptive-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_8',
      component: ConsumptiveSummaryComponent,
      requireValidForm: true,
      form: fb.group(consumptive.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
