import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { InformativeCancelRequestDataComponent } from './steps/informative-cancel-request-data/informative-cancel-request-data.component';
import { informativeCancelRequestSummaryComponent } from './steps/informative-cancel-request-summary/informative-cancel-request-summary.component';
import { InformativeCancellation } from '@shared/models/features/Informative/Cancellation/informativeCancellation';
import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';

// Factory function to create informative steps with forms
export function createInformativeCancellationSteps(
  fb: FormBuilder,
  informativeCancellation: InformativeCancellation = new InformativeCancellation()
) {
  const lang = inject(TranslateService);

  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: InformativeCancelRequestDataComponent,
      requireValidForm: true,
      form: fb.group(generalData.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'MeetingRequestApprovalModel',
      label: 'WORKSHOP_MODIFICATION.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_2',
      component: informativeCancelRequestSummaryComponent,
      requireValidForm: true,
      form: fb.group(Approval.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
  ]);
}
