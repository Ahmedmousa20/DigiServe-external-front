import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';
import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { ConferenceCancelRequestDataComponent } from '../steps/conference-cancel-request-data/conference-cancel-request-data.component';
import { ConferencePreview } from '@shared/models/features/summit/conference/conference-preview';
import { ConferenceCancelRequestSummaryComponent } from '../steps/conference-cancel-request-summary/conference-cancel-request-summary.component';

// Factory function to create Conference steps with forms
export function createConferenceCancellationSteps(
  fb: FormBuilder,
  ConferenceCancellation: ConferencePreview = new ConferencePreview()
) {
  const lang = inject(TranslateService);

  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'CANCELLATION_REQUEST.TITLE',
      stepName: 'STEPS_MARK.STEP_1',
      component: ConferenceCancelRequestDataComponent,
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
      component: ConferenceCancelRequestSummaryComponent,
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
