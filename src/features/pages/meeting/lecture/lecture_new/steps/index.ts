// Workshop Step Components - Barrel Export
export { LicenseTypeStepComponent } from './license-type-step/license-type-step.component';
export { EventDetailsStepComponent } from './event-details-step/event-details-step.component';
export { EventOwnerStepComponent } from './event-owner-step/event-owner-step.component';
export { EventVenueStepComponent } from './event-venue-step/event-venue-step.component';
export { AttachmentsStepComponent } from './attachments-step/attachments-step.component';
export { OrderSummaryStepComponent } from './order-summary-step/order-summary-step.component';
export { LectureSpeakerComponent } from './lecture-speaker/lecture-speaker.component';

// Re-export stepper types for convenience
export type {
  WizardStepComponent,
  FormWizardStepComponent,
  StepperApi
} from '@shared/components/stepper/stepper.types';
