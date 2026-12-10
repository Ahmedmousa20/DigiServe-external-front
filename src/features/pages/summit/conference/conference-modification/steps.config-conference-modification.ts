// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper';
import { EditRequestDataComponent } from '../../summit-modifications-shared-steps/summit-modifications-edit-request-data-step/summit-modifications-edit-request-data-step.component';
import { EditReasonComponent } from '../../summit-modifications-shared-steps/summit-modifications-edit-reason-step/summit-modifications-edit-reason-step.component';
import { RequestSummaryComponent } from '../../summit-modifications-shared-steps/summit-modifications-request-summary-step/summit-modifications-request-summary-step.component';
import { ConferenceModification } from '@shared/models/features/summit/conference/conference-modification/conference-modification';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

// Factory function to create workshop steps with forms
export function createConferenceModificationSteps(
  fb: FormBuilder,
  conferenceModification: ConferenceModification = new ConferenceModification(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'modification-event-request',
      label: 'WORKSHOP_MODIFICATION.REQUEST_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestDataComponent,
      requireValidForm: true,
      form: fb.group({
        ...conferenceModification.summitDate.buildForm(),
        ...conferenceModification.summitPlace.buildForm(),
        ...conferenceModification.summitModifyToggle.buildForm(),
      }),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'modification-event-reason',
      label: 'WORKSHOP_MODIFICATION.REASON',
      stepName: 'STEPS_MARK.STEP_2',
      component: EditReasonComponent,
      requireValidForm: true,
      form: fb.group(conferenceModification.summitModifyReason.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },

    {
      id: 'modification-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: RequestSummaryComponent,
      requireValidForm: true,
      form: fb.group({
        ...conferenceModification.declaration.buildForm(),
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
