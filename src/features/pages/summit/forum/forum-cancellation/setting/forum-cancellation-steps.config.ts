import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';
import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { ForumPreview } from '@shared/models/features/summit/forum/forum-preview';
import { ForumCancelRequestDataComponent } from '../steps/forum-cancel-request-data/forum-cancel-request-data.component';
import { ForumCancelRequestSummaryComponent } from '../steps/forum-cancel-request-summary/forum-cancel-request-summary.component';

// Factory function to create Forum steps with forms
export function createForumCancellationSteps(
  fb: FormBuilder,
  ForumCancellation: ForumPreview = new ForumPreview()
) {
  const lang = inject(TranslateService);

  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: ForumCancelRequestDataComponent,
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
      component: ForumCancelRequestSummaryComponent,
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
