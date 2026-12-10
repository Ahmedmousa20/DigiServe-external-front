import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { TranslateService } from '@ngx-translate/core';
import { Lecture } from '@shared/models/features/meeting/lecture/lecture';
import { MeetingTypeAndAddressStepComponent } from '../shared-steps/meeting-type-and-address-step/meeting-type-and-address-step.component';
import { MeetingAttendenceStepComponent } from '../shared-steps/meeting-attendence-step/meeting-attendence-step.component';
import { MeetingEventDetailsStepComponent } from '../shared-steps/meeting-event-details-step/meeting-event-details-step.component';
import { MeetingOwnerStepComponent } from '../shared-steps/meeting-owner-step/meeting-owner-step.component';
import { MeetingPlacementStepComponent } from '../shared-steps/meeting-placement-step/meeting-placement-step.component';
import { MeetingAttatchmentStepComponent } from '../shared-steps/meeting-attatchment-step/meeting-attatchment-step-component';
import { MeetingSummaryStepComponent } from '../shared-steps/meeting-summary-step/meeting-summary-step.component';
import { MeetingLectureSpeakerComponent } from './step/lecture-speaker/lecture-speaker.component';
import { LectureTypeAndAddressStepComponent } from './step/lecture-type-and-address-step/lecture-type-and-address-step.component';

export function createLectureSteps(
  fb: FormBuilder,
  lecture: Lecture = new Lecture(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'event-details',
      label: 'WORKSHOP.STEPS.LICENSE_TYPE',
      stepName: 'STEPS_MARK.STEP_1',
      component: LectureTypeAndAddressStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingRequestCategoryAndAddressModel.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'event-names',
      label: 'WORKSHOP.STEPS.EVENT_DETAILS',
      stepName: 'STEPS_MARK.STEP_2',
      component: MeetingEventDetailsStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingRequestDataModel.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'event-owner-details',
      label: 'WORKSHOP.STEPS.EVENT_OWNER',
      stepName: 'STEPS_MARK.STEP_3',
      component: MeetingOwnerStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingRequestOwnerDataModel.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-location',
      label: 'WORKSHOP.STEPS.EVENT_VENUE',
      stepName: 'STEPS_MARK.STEP_4',
      component: MeetingPlacementStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingHostPlaceModel.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'event-speaker',
      label: 'LECTURE.STEPS.step5',
      stepName: 'STEPS_MARK.STEP_5',
      component: MeetingLectureSpeakerComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingHostExternalSpeakerModel.buildForm()),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'attachments',
      label: 'WORKSHOP.STEPS.ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_6',
      component: MeetingAttatchmentStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'WORKSHOP.STEPS.ORDER_SUMMARY',
      stepName: 'STEPS_MARK.STEP_7',
      component: MeetingSummaryStepComponent,
      requireValidForm: true,
      form: fb.group(lecture.meetingRequestApprovalModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '6',
        headerClass: 'step-header-6',
      },
    },
  ]);
}
