import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { TranslateService } from '@ngx-translate/core';

import { Seminar } from '@shared/models/features/summit/seminar/seminar';
import { SummitTypeAndAddressComponent } from '../shared-steps/summit-type-and-address-step/summit-type-and-address-step.component';
import { SummitAttendanceComponent } from '../shared-steps/summit-attendence-step/summit-attendence-step.component';
import { SummitDateComponent } from '../shared-steps/summit-date-step/summit-date-step.component';
import { SummitOwnerComponent } from '../shared-steps/summit-owner-step/summit-owner-step.component';
import { SummitPlacementComponent } from '../shared-steps/summit-placement-step/summit-placement-step.component';
import { SummitAttatchmentComponent } from '../shared-steps/summit-attatchment-step/summit-attatchment-step-component';
import { SummitSummaryComponent } from '../shared-steps/summit-summary-step/summit-summary-step.component';
import { SeminarParticipationComponent } from './steps/seminar-participation/seminar-participation.component';
import { SummitSpeakersStepComponent } from '../shared-steps/summit-speakers-step/summit-speakers-step.component';

export function createSeminarSteps(
  fb: FormBuilder,
  seminar: Seminar = new Seminar(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'event-details',
      label: 'INFORMATIVE.BASIC_INFORMATION',
      stepName: 'STEPS_MARK.STEP_1',
      component: SummitTypeAndAddressComponent,
      requireValidForm: true,
      form: fb.group(seminar.summitClassificationAndTitle.buildForm()),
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
      form: fb.group(seminar.summitAttendance.buildForm()),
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
      form: fb.group(seminar.summitDate.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-owner-details',
      label: 'INFORMATIVE.EVENT_MANAGER',
      stepName: 'STEPS_MARK.STEP_4',
      component: SummitOwnerComponent,
      requireValidForm: true,
      form: fb.group(seminar.summitOwnerAndStaff.buildForm()),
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
      form: fb.group(seminar.summitPlace.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'event-participantion',
      label: 'SEMINAR.PARTICIPATION_DATA',
      stepName: 'STEPS_MARK.STEP_6',
      component: SeminarParticipationComponent,
      requireValidForm: true,
      form: fb.group(seminar.seminarParticipantsData.buildForm()),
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
      form: fb.group(seminar.summitSpeakersParticipants.buildForm()),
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
      form: fb.group(seminar.serviceAttachmentModel.buildForm()),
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
      form: fb.group(seminar.termsAndConditionsAgreement.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
