import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';

import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { InternshipCancelRequestDataComponent } from './steps/internship-cancel-request-data/internship-cancel-request-data.component';
import { InternshipCancelRequestSummaryComponent } from './steps/internship-cancel-request-summary/internship-cancel-request-summary.component';
import { InternshipCancellation } from '@shared/models/features/internship/Cancellation/internshipCancellation';
import { CancellationGeneralDataModel } from '@shared/models/features/internship/Cancellation/forms/CancellationGeneralDataModel';
import { ApprovalModel } from '@shared/models/features/internship/Cancellation/forms/ApprovalModel';

// Factory function to create internship steps with forms
export function createInternshipCancellationSteps(
  fb: FormBuilder,
  internshipCancellation: InternshipCancellation = new InternshipCancellation()
) {
  const generalData = new CancellationGeneralDataModel();
  const Approval = new ApprovalModel();
  const lang = inject(TranslateService);

  return defineSteps([
    {
      id: 'CancellationGeneralDataModel',
      label: 'INTERNSHIP.CANCELATION_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: InternshipCancelRequestDataComponent,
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
      component: InternshipCancelRequestSummaryComponent,
      form: fb.group(Approval.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
  ]);
}
