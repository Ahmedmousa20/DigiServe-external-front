

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

import { FormBuilder } from "@angular/forms";
import { TranslateService } from "@ngx-translate/core";
import { defineSteps } from "@shared/components/stepper";
import { CommercialModification } from "@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification";
import { EditRequestDataComponent } from "./steps/edit-request-data/edit-request-data.component";
import { EditReasonComponent } from "./steps/edit-reason/edit-reason.component";
import { RequestSummaryComponent } from "./steps/request-summary/request-summary.component";
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

// Factory function to create workshop steps with forms
export function createCommercialModificationSteps(
  fb: FormBuilder,
  commercialModification: CommercialModification = new CommercialModification(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'commercial-modification-event-request',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestDataComponent,
      requireValidForm: true,
    form: fb.group({
      ...commercialModification.commercialDate.buildForm(),
     ...(commercialModification.commercialPlace.buildForm()),
      ...commercialModification.commercialModifyToggle.buildForm(),
    }

  ),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'commercial-modification-event-reason',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_2',
      component: EditReasonComponent,
      requireValidForm: true,
       form: fb.group(commercialModification.commercialModifyReason.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },

    {
      id: 'commercial-modification-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: RequestSummaryComponent,
      requireValidForm: true,
       form: fb.group({
         ...commercialModification.declaration.buildForm(),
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
