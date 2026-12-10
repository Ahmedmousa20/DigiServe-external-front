import { FormBuilder } from "@angular/forms";
import { TranslateService } from "@ngx-translate/core";
import { defineSteps } from "@shared/components/stepper";
import { Visa } from "@shared/models/features/visa/visa";
import { EditRequestDataComponent } from "../summit/summit-modifications-shared-steps/summit-modifications-edit-request-data-step/summit-modifications-edit-request-data-step.component";
import { VisaCertificateRequestDetailsComponent } from "./steps/certificate-request-details/certificate-request-details.component";
import { VisaSummaryComponent } from "./steps/visa-request-summary/visa-summary.component";

export function createVisaSteps(
  fb: FormBuilder,
  visa: Visa = new Visa(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'visa-certification-details',
      label: 'VISA.VISA_CERTIFICATION_REQUEST', // Keeping existing label references per instructions
      stepName: 'STEPS_MARK.STEP_1',
      component: VisaCertificateRequestDetailsComponent,
      requireValidForm: true,
      form: fb.group(visa.visaAttestationModel?.buildForm()),
      prime: {
        icon: 'pi pi-user',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'visa-request-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_2',
      component: VisaSummaryComponent,
      requireValidForm: true,
      form: fb.group(visa.visaAttestationRequestApprovalModel.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
  ]);
}
