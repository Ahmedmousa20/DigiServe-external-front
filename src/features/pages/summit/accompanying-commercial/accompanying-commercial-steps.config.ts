import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { CustomValidators } from '@shared/validators/custom-validators';
import { TranslateService } from '@ngx-translate/core';

import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';
import { SummitTypeAndAddressComponent } from '../shared-steps/summit-type-and-address-step/summit-type-and-address-step.component';
import { SummitAttendanceComponent } from '../shared-steps/summit-attendence-step/summit-attendence-step.component';
import { SummitDateComponent } from '../shared-steps/summit-date-step/summit-date-step.component';
import { SummitOwnerComponent } from '../shared-steps/summit-owner-step/summit-owner-step.component';
import { SummitPlacementComponent } from '../shared-steps/summit-placement-step/summit-placement-step.component';
import { SummitAttatchmentComponent } from '../shared-steps/summit-attatchment-step/summit-attatchment-step-component';
import { SummitSummaryComponent } from '../shared-steps/summit-summary-step/summit-summary-step.component';
import { AccompanyingCommercialParticipationComponent } from './steps/accompanying-commercial-participation/accompanying-commercial-participation.component';
import { SpeakersDataForumComponent } from '@features/pages/forum/shared/speakers-data-forum/speakers-data-forum.component';
import { SummitSpeakersStepComponent } from '../shared-steps/summit-speakers-step/summit-speakers-step.component';

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

// Factory function to create workshop steps with forms
export function createAccompanyingCommercialSteps(
  fb: FormBuilder,
  accompanyingCommercial: AccompanyingCommercial = new AccompanyingCommercial(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'event-details',
      label: 'INFORMATIVE.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: SummitTypeAndAddressComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitClassificationAndTitle.buildForm()),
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
      component: SummitAttendanceComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitAttendance.buildForm()),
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
      component: SummitDateComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitDate.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-owner-details',
      label: 'REQUEST_DEATAILS.EVENT_MANAGER',
      stepName: 'STEPS_MARK.STEP_4',
      component: SummitOwnerComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitOwnerAndStaff.buildForm()),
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
      component: SummitPlacementComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitPlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'event-participantion',
      label: 'CONSUPMTION.PARTICIPANTS_COUNT',
      stepName: 'STEPS_MARK.STEP_6',
      component: AccompanyingCommercialParticipationComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.accompanyingCommercialParticipantsData.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'event-speakers',
      label: 'بيانات مشاركه المتحدثين',
      stepName: 'STEPS_MARK.STEP_7',
      component: SummitSpeakersStepComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.summitSpeakersParticipants.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'attachments',
      label: 'FILE_UPLOAD.ARIA.SUPPORTING_ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_8',
      component: SummitAttatchmentComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_9',
      component: SummitSummaryComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercial.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
