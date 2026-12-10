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
} from '@shared/models/features/workshop/forms';
import { eventOwnerMatchValidator } from '@shared/validators';

// Factory function to create workshop steps with forms
export function createWorkshopSteps(
  fb: FormBuilder,
  workshop: Workshop = new Workshop(),
  translate: TranslateService
) {
  // Initialize sub-models from the workshop instance or create new ones
  workshop.initializeSubModels();

  const licenseTypeModel = workshop.meetingRequestCategoryAndAddressModel || new licenseType();
  const eventDetailsModel = workshop.meetingRequestDataModel || new eventDetails();
  const eventOwnerModel = workshop.meetingRequestOwnerDataModel || new EventOwner();
  const eventVenueModel = workshop.meetingHostPlaceModel || new EventVenue();
  const serviceAttachmentModel = workshop.serviceAttachmentModel || new ServiceAttachment();
  const orderSummaryModel = workshop.meetingRequestApprovalModel || new OrderSummary();

  return defineSteps([
    {
      id: 'license-type',
      label: 'WORKSHOP.STEPS.LICENSE_TYPE',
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
      label: 'WORKSHOP.STEPS.EVENT_DETAILS',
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
      label: 'WORKSHOP.STEPS.EVENT_OWNER',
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
      label: 'WORKSHOP.STEPS.EVENT_VENUE',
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
      label: 'WORKSHOP.STEPS.ATTACHMENTS',
      stepName: 'STEPS_MARK.STEP_5',
      component: AttachmentsStepComponent,
      requireValidForm: false,
      form: fb.group(serviceAttachmentModel.buildForm()),
      prime: {
        icon: 'pi pi-paperclip',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
    {
      id: 'order-summary',
      label: 'WORKSHOP.STEPS.ORDER_SUMMARY',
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
