import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { TranslateService } from '@ngx-translate/core';
import { Forum } from '@shared/models/features/summit/forum/forum';
import { Conference } from '@shared/models/features/summit/conference/conference';
import { SummitTypeAndAddressComponent } from '@features/pages/summit/shared-steps/summit-type-and-address-step/summit-type-and-address-step.component';
import { SummitAttendanceComponent } from '@features/pages/summit/shared-steps/summit-attendence-step/summit-attendence-step.component';
import { SummitDateComponent } from '@features/pages/summit/shared-steps/summit-date-step/summit-date-step.component';
import { SummitOwnerComponent } from '@features/pages/summit/shared-steps/summit-owner-step/summit-owner-step.component';
import { SummitPlacementComponent } from '@features/pages/summit/shared-steps/summit-placement-step/summit-placement-step.component';
import { SummitAttatchmentComponent } from '@features/pages/summit/shared-steps/summit-attatchment-step/summit-attatchment-step-component';
import {
  SummitSummaryComponent as SummaryComponent,
  SummitSummaryComponent,
} from '@features/pages/summit/shared-steps/summit-summary-step/summit-summary-step.component';
import { ConferenceParticipationComponent } from './steps/conference-participation/conference-participation.component';
import { SpeakersDataForumComponent } from '@features/pages/forum/shared/speakers-data-forum/speakers-data-forum.component';
import { SummitSpeakersStepComponent } from '../shared-steps/summit-speakers-step/summit-speakers-step.component';

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

// Factory function to create workshop steps with forms
export function createConferenceSteps(
  fb: FormBuilder,
  conference: Conference = new Conference(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'event-details',
      label: 'SUMMIT.SECTION_TITLE',
      stepName: 'STEPS_MARK.STEP_1',
      component: SummitTypeAndAddressComponent,
      requireValidForm: true,
      form: fb.group(conference.summitClassificationAndTitle.buildForm()),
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
      form: fb.group(conference.summitAttendance.buildForm()),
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
      form: fb.group(conference.summitDate.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-owner-details',
      label: 'INFORMATIVE.OWNERS_AND_EMPLOYEES_SUMMIT',
      stepName: 'STEPS_MARK.STEP_4',
      component: SummitOwnerComponent,
      requireValidForm: true,
      form: fb.group(conference.summitOwnerAndStaff.buildForm()),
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
      form: fb.group(conference.summitPlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'event-participantion',
      label: 'CONFERENCE.FORUM_PARTCIPATION_DATA',
      stepName: 'STEPS_MARK.STEP_6',
      component: ConferenceParticipationComponent,
      requireValidForm: true,
      form: fb.group(conference.conferenceParticipantsData.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '6',
        headerClass: 'step-header-6',
      },
    },
    {
      id: 'event-speakers',
      label: 'SUMMIT.SPEAKER_PARTICIPATION_DATA',
      stepName: 'STEPS_MARK.STEP_7',
      component: SummitSpeakersStepComponent,
      requireValidForm: true,
      form: fb.group(conference.summitSpeakersParticipants.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'event-attachments',
      label: 'FILE_UPLOAD.ARIA.SUPPORTING_ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_8',
      component: SummitAttatchmentComponent,
      requireValidForm: true,
      form: fb.group(conference.serviceAttachmentModel.buildForm()),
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
      form: fb.group(conference.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
