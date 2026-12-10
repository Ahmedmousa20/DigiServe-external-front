import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { GatheringCancelRequestDataComponent } from './steps/gathering-cancel-request-data/gathering-cancel-request-data.component';
import { GatheringCancelRequestSummaryComponent } from './steps/gathering-cancel-request-summary/gathering-cancel-request-summary.component';
import { GatheringCancellation } from '@shared/models/features/gathering/Cancellation/gatheringCancellation';
import { CancellationGeneralDataModel } from '@shared/models/features/gathering/Cancellation/forms/CancellationGeneralDataModel';
import { ApprovalModel } from '@shared/models/features/gathering/Cancellation/forms/ApprovalModel';

// Factory function to create gathering steps with forms
export function createGatheringCancellationSteps(
  fb: FormBuilder,
  gatheringCancellation: GatheringCancellation = new GatheringCancellation()
) {
  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();
  const lang = inject(TranslateService);

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: GatheringCancelRequestDataComponent,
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
      component: GatheringCancelRequestSummaryComponent,
      form: fb.group(Approval.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
  ]);
}
