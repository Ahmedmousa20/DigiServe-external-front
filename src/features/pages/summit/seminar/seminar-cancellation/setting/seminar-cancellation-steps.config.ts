import { FormBuilder } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';
import { CancellationGeneralDataModel } from '@shared/models/features/workshop/Cancellation/forms/CancellationGeneralDataModel';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SeminarCancelRequestDataComponent } from '../steps/seminar-cancel-request-data/seminar-cancel-request-data.component';
import { SeminarCancelRequestSummaryComponent } from '../steps/seminar-cancel-request-summary/seminar-cancel-request-summary.component';

// Factory function to create Commercial steps with forms
export function createCommercialCancellationSteps(
  fb: FormBuilder,
  CommercialCancellation: CommercialPreview = new CommercialPreview()
) {
  const lang = inject(TranslateService);

  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'CANCELLATION_REQUEST.TITLE',
      stepName: 'STEPS_MARK.STEP_1',
      component: SeminarCancelRequestDataComponent,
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
      component: SeminarCancelRequestSummaryComponent,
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
