import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { WorkshopCancelRequestDataComponent } from './steps/workshop-cancel-request-data/workshop-cancel-request-data.component';
import { WorkshopCancelRequestSummaryComponent } from './steps/workshop-cancel-request-summary/workshop-cancel-request-summary.component';
import { WorkShopCancellation } from '@shared/models/features/workshop/Cancellation/workshopCancellation';
import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';

// Factory function to create workshop steps with forms
export function createWorkshopCancellationSteps(
  fb: FormBuilder,
  workshopCancellation: WorkShopCancellation = new WorkShopCancellation()
) {
  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();
  const lang = inject(TranslateService);

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: WorkshopCancelRequestDataComponent,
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
      component: WorkshopCancelRequestSummaryComponent,
      form: fb.group(Approval.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
  ]);
}
