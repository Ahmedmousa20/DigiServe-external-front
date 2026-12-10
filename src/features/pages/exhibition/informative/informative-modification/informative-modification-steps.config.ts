import { FormBuilder, FormGroup } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper';
import { EditRequestStepComponent } from './edit-request-step/edit-request-step.component';
import { ReasonModificationStepComponent } from './reason-modification-step/reason-modification-step.component';
import { SummaryDeclarationStepComponent } from './summary-declaration-step/summary-declaration-step.component';

export function createInformativeModificationSteps(
  fb: FormBuilder,
  mainForm: FormGroup,
  reasonForm: FormGroup,
  declarationForm: FormGroup
) {
  return defineSteps([
    {
      id: 'informativeModificationModel',
      label: 'INFORMATIVE_MODIFICATION.EDIT_REQUEST_DATA',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestStepComponent,
      requireValidForm: true,
      form: mainForm,
    },
    {
      id: 'reasonModificationModel',
      label: 'INFORMATIVE_MODIFICATION.MODIFICATION_REASON',
      stepName: 'STEPS_MARK.STEP_2',
      component: ReasonModificationStepComponent,
      requireValidForm: true,
      form: reasonForm,
    },
    {
      id: 'declarationModel',
      label: 'INFORMATIVE_MODIFICATION.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: SummaryDeclarationStepComponent,
      requireValidForm: true,
      form: declarationForm,
    },
  ]);
}
