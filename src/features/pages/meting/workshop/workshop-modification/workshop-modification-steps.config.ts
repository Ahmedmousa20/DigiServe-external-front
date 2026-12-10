import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper';
import { WorkshopModification } from '@shared/models/features/meeting/workshop/workshop-modification';
import { AccompanyingCommercialModification } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial-modification';
import { MeetingModificationsEditRequestDataStepComponent } from '../../meeting-modifications-shared-steps/meeting-modifications-edit-request-data-step/meeting-modifications-edit-request-data-step.component';
import { MeetingModificationsEditReasonStepComponent } from '../../meeting-modifications-shared-steps/meeting-modifications-edit-reason-step/meeting-modifications-edit-reason-step.component';
import { MeetingModificationsRequestSummaryStepComponent } from '../../meeting-modifications-shared-steps/meeting-modifications-request-summary-step/meeting-modifications-request-summary-step.component';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

// Factory function to create accompanying commercial modification steps with forms
export function createWorkshopModificationSteps(
  fb: FormBuilder,
  workshopModification: WorkshopModification = new WorkshopModification(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'modification-event-request',
      label: 'MODIFICATION_REQUEST_STEPS.REQUEST_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: MeetingModificationsEditRequestDataStepComponent,
      requireValidForm: true,
      form: fb.group({
        ...workshopModification.meetingDate.buildForm(),
        ...workshopModification.meetingHostPlaceModel.buildForm(),
        ...workshopModification.meetingModifyToggle.buildForm(),
      }),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'modification-event-reason',
      label: 'MODIFICATION_REQUEST_STEPS.REASON',
      stepName: 'STEPS_MARK.STEP_2',
      component: MeetingModificationsEditReasonStepComponent,
      requireValidForm: true,
      form: fb.group(workshopModification.meetingModifyReason.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },

    {
      id: 'modification-order-summary',
      label: 'MODIFICATION_REQUEST_STEPS.SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: MeetingModificationsRequestSummaryStepComponent,
      requireValidForm: true,
      form: fb.group({
        ...workshopModification.declaration.buildForm(),
        // ملاحظات مقدم الطلب لما الطلب يكون راجع لاستكمال المتطلبات
        note: fb.group(new RequestExternalNote().buildForm()),
      }),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },
  ]);
}
