import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper';
import { AccompanyingCommercialModification } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial-modification';
import { EditRequestDataComponent } from '../../summit-modifications-shared-steps/summit-modifications-edit-request-data-step/summit-modifications-edit-request-data-step.component';
import { EditReasonComponent } from '../../summit-modifications-shared-steps/summit-modifications-edit-reason-step/summit-modifications-edit-reason-step.component';
import { RequestSummaryComponent } from '../../summit-modifications-shared-steps/summit-modifications-request-summary-step/summit-modifications-request-summary-step.component';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

// Factory function to create accompanying commercial modification steps with forms
export function createAccompanyingCommercialModificationSteps(
  fb: FormBuilder,
  accompanyingCommercialModification: AccompanyingCommercialModification = new AccompanyingCommercialModification(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'modification-event-request',
      label: 'MODIFICATION_REQUEST_STEPS.REQUEST_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestDataComponent,
      requireValidForm: true,
      form: fb.group({
        ...accompanyingCommercialModification.summitDate.buildForm(),
        ...accompanyingCommercialModification.summitPlace.buildForm(),
        ...accompanyingCommercialModification.summitModifyToggle.buildForm(),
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
      component: EditReasonComponent,
      requireValidForm: true,
      form: fb.group(accompanyingCommercialModification.summitModifyReason.buildForm()),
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
      component: RequestSummaryComponent,
      requireValidForm: true,
      form: fb.group({
        ...accompanyingCommercialModification.declaration.buildForm(),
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
