import { FormBuilder, Validators } from '@angular/forms';
import { previousEventsCountValidator } from '../shared/previous-events-count.validator';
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
import { CommercialAttendanceComponent } from './steps/commercial-attendance/commercial-attendance.component';
import { CommercialForumDateComponent } from '@features/pages/forum/commercial-forum/commercial-forum-date/commercial-forum-date.component';
import { CommercialDateComponent } from './steps';
import { CommercialOwnerComponent } from './steps/commercial-owner/commercial-owner.component';
import { CommercialPlacementComponent } from './steps/commercial-placement/commercial-placement.component';
import { CommercialPreviewComponent } from './steps/commercial-preview/commercial-preview.component';
import { CommercialSummaryComponent } from './steps/commercial-summary/commercial-summary.component';
import { CommercialTypeAndAddressComponent } from './steps/commercial-type-and-address/commercial-type-and-address.component';
import { CommercialAttatchmentComponent } from './steps/commercial-attatchment/commercial-attatchment.component';

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

// Factory function to create workshop steps with forms
export function createCommercialSteps(
  fb: FormBuilder,
  commercial: Commercial = new Commercial(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'commercial-event-details',
      label: 'INFORMATIVE.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: CommercialTypeAndAddressComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialClassificationAndTitle.buildForm(), {
        validators: [
          previousEventsCountValidator(
            'eventLocalOccurrencesPerYear',
            'commercialLocalPreviousEventLocation',
            'localPreviousEventsCountMismatch'
          ),
          previousEventsCountValidator(
            'eventUInternationalOccurrencesPerYear',
            'commercialInternationalPreviousEventLocation',
            'internationalPreviousEventsCountMismatch'
          ),
        ],
      }),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'commercial-event-attendance',
      label: 'INFORMATIVE.ATTENDEE_INFORMATION',
      stepName: 'STEPS_MARK.STEP_2',
      component: CommercialAttendanceComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialAttendance.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'commercial-event-date',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_3',
      component: CommercialDateComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialDate.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'commercial-event-owner-details',
      label: 'CONSUMPTIVE.OWNERS_AND_EMPLOYEES',
      stepName: 'STEPS_MARK.STEP_4',
      component: CommercialOwnerComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialOwnerAndStaff.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'commercial-event-location',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_5',
      component: CommercialPlacementComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialPlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'commercial-event-preview',
      label: 'CONSUPMTION.PARTICIPANTS_COUNT',
      stepName: 'STEPS_MARK.STEP_6',
      component: CommercialPreviewComponent,
      requireValidForm: true,
      form: fb.group(commercial.commercialParticipantsData.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'commercial-attachments',
      label: 'FILE_UPLOAD.ARIA.SUPPORTING_ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_7',
      component: CommercialAttatchmentComponent,
      requireValidForm: true,
      form: fb.group(commercial.serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'commercial-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_8',
      component: CommercialSummaryComponent,
      requireValidForm: true,
      form: fb.group(commercial.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
