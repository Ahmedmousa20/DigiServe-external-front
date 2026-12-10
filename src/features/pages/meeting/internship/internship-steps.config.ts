import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { Workshop } from '@shared/models/features/workshop/workshop';
import {
  LicenseTypeStepComponent,
  EventDetailsStepComponent,
  EventOwnerStepComponent,
  EventVenueStepComponent,
  AttachmentsStepComponent,
  OrderSummaryStepComponent,
} from './steps';
import {
  licenseType,
  eventDetails,
  EventOwner,
  EventVenue,
  OrderSummary,
  ServiceAttachment,
} from '@shared/models/features/internship/forms';
import { eventOwnerMatchValidator } from '@shared/validators';
import { Internship } from '@shared/models/features/internship/internship';

// Factory function to create internship steps with forms
export function createInternshipSteps(
  fb: FormBuilder,
  internship: Internship = new Internship(),
  translate: TranslateService
) {
  // Initialize sub-models from the internship instance or create new ones
  internship.initializeSubModels();

  const licenseTypeModel = internship.internshipRequestCategoryAndAddressModel || new licenseType();
  const eventDetailsModel = internship.meetingRequestDataModel || new eventDetails();
  const eventOwnerModel = internship.meetingRequestOwnerDataModel || new EventOwner();
  const eventVenueModel = internship.meetingHostPlaceModel || new EventVenue();
  const serviceAttachmentModel = internship.serviceAttachmentModel || new ServiceAttachment();
  const orderSummaryModel = internship.meetingRequestApprovalModel || new OrderSummary();

  return defineSteps([
    {
      id: 'license-type',
      label: 'INTERNSHIP.STEPS.LICENSE_TYPE',
      stepName: 'STEPS_MARK.STEP_1',
      component: LicenseTypeStepComponent,
      requireValidForm: true,
      form: fb.group(licenseTypeModel.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'event-details',
      label: 'INTERNSHIP.STEPS.EVENT_DETAILS',
      stepName: 'STEPS_MARK.STEP_2',
      component: EventDetailsStepComponent,
      requireValidForm: true,
      form: fb.group(eventDetailsModel.buildForm()),
      prime: {
        icon: 'pi pi-calendar',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'event-owner',
      label: 'INTERNSHIP.STEPS.EVENT_OWNER',
      stepName: 'STEPS_MARK.STEP_3',
      component: EventOwnerStepComponent,
      requireValidForm: true,
      form: fb.group(eventOwnerModel.buildForm(), { validators: eventOwnerMatchValidator() }),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'event-venue',
      label: 'INTERNSHIP.STEPS.EVENT_VENUE',
      stepName: 'STEPS_MARK.STEP_4',
      component: EventVenueStepComponent,
      requireValidForm: true,
      form: EventVenue.createFormGroup(fb, eventVenueModel),
      prime: {
        icon: 'pi pi-map-marker',
        badge: '4',
        headerClass: 'step-header-4',
      },
    },
    {
      id: 'attachments',
      label: 'INTERNSHIP.STEPS.ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_5',
      component: AttachmentsStepComponent,
      requireValidForm: true,
      form: fb.group(serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'INTERNSHIP.STEPS.ORDER_SUMMARY',
      stepName: 'STEPS_MARK.STEP_6',
      component: OrderSummaryStepComponent,
      requireValidForm: true,
      form: fb.group(orderSummaryModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '6',
        headerClass: 'step-header-6',
      },
    },
  ]);
}
