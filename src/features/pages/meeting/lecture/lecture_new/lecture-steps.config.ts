import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { eventOwnerMatchValidator } from '@shared/validators';
import { LecturelicenseType } from '@shared/models/features/Lecture/forms/lecture-license-type';
import { LectureEventDetails } from '@shared/models/features/Lecture/forms/lecture-event-details';
import { LectureEventOwner } from '@shared/models/features/Lecture/forms/lecture-event-owner';
import { LectureEventVenue } from '@shared/models/features/Lecture/forms/lecture-event-venue';
import { LectureOrderSummary } from '@shared/models/features/Lecture/forms/lecture-order-summary';
import { LectureServiceAttachment } from '@shared/models/features/Lecture/forms/lecture-service-attachment';
import {
  LicenseTypeStepComponent,
  EventDetailsStepComponent,
  EventOwnerStepComponent,
  EventVenueStepComponent,
  AttachmentsStepComponent,
  OrderSummaryStepComponent,
  LectureSpeakerComponent,
} from './steps';
import { Speaker } from '@shared/models/features/Lecture/forms/speaker';
// Factory function to create Lecture steps with forms
export function createLectureSteps(
  fb: FormBuilder,
  lecture: Lecture = new Lecture(),
  translate: TranslateService
) {
  // Initialize sub-models from the Lecture instance or create new ones
  lecture.initializeSubModels();

  const licenseTypeModel =
    lecture.meetingRequestCategoryAndAddressModel || new LecturelicenseType();
  const eventDetailsModel = lecture.meetingRequestDataModel || new LectureEventDetails();
  const eventOwnerModel = lecture.meetingRequestOwnerDataModel || new LectureEventOwner();
  const eventVenueModel = lecture.meetingHostPlaceModel || new LectureEventVenue();
  const serviceAttachmentModel = lecture.serviceAttachmentModel || new LectureServiceAttachment();
  const orderSummaryModel = lecture.meetingRequestApprovalModel || new LectureOrderSummary();
  const SpeakerModel = lecture.meetingHostExternalSpeakerModel || new Speaker();

  return defineSteps([
    {
      id: 'license-type',
      label: 'LECTURE.STEPS.step1',
      stepName: 'STEPS_MARK.STEP_1',
      component: LicenseTypeStepComponent,
      // requireValidForm: true,
      form: fb.group(licenseTypeModel.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'event-details',
      label: 'LECTURE.STEPS.step2',
      stepName: 'STEPS_MARK.STEP_2',
      component: EventDetailsStepComponent,
      // requireValidForm: true,
      form: fb.group(eventDetailsModel.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'event-owner',
      label: 'LECTURE.STEPS.step3',
      stepName: 'STEPS_MARK.STEP_3',
      component: EventOwnerStepComponent,
      // requireValidForm: true,
      form: fb.group(eventOwnerModel.buildForm(), { validators: eventOwnerMatchValidator() }),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-venue',
      label: 'LECTURE.STEPS.step4',
      stepName: 'STEPS_MARK.STEP_4',
      component: EventVenueStepComponent,
      // requireValidForm: true,
      form: eventVenueModel.createFormGroup(fb, eventVenueModel),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },

    {
      id: 'speakers',
      label: 'LECTURE.STEPS.step5',
      stepName: 'STEPS_MARK.STEP_5',
      component: LectureSpeakerComponent,
      // requireValidForm: true,
      form: fb.group(SpeakerModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'attachments',
      label: 'LECTURE.STEPS.step6',
      stepName: 'STEPS_MARK.STEP_6',
      component: AttachmentsStepComponent,
      // requireValidForm: true,
      form: fb.group(serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '6',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'LECTURE.STEPS.step7',
      stepName: 'STEPS_MARK.STEP_7',
      component: OrderSummaryStepComponent,
      // requireValidForm: true,
      form: fb.group(orderSummaryModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '7',
        headerClass: 'step-header-6',
      },
    },
  ]);
}
