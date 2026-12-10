

// import { AttachmentsStepComponent } from '../../../../app/features/wizard-demo/steps/attachments-step/attachments-step.component';

import { FormBuilder } from "@angular/forms";
import { TranslateService } from "@ngx-translate/core";
import { defineSteps } from "@shared/components/stepper";
import { InformativeModificationV2 } from "@shared/models/features/exhibition/informative/informative-modification-v2/informative-modification-v2";
import { EditRequestDataComponent } from "./steps/edit-request-data/edit-request-data.component";
import { EditReasonComponent } from "./steps/edit-reason/edit-reason.component";
import { RequestSummaryComponent } from "./steps/request-summary/request-summary.component";
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

// Factory function to create workshop steps with forms
export function createInformativeModificationV2Steps(
  fb: FormBuilder,
  informativeModification: InformativeModificationV2 = new InformativeModificationV2(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'informative-modification-v2-event-request',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestDataComponent,
      requireValidForm: true,
    form: fb.group({
      ...informativeModification.informativeDate.buildForm(),
     ...(informativeModification.informativePlace.buildForm()),
      ...informativeModification.informativeModifyToggle.buildForm(),
    }

  ),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'informative-modification-v2-event-reason',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_2',
      component: EditReasonComponent,
      requireValidForm: true,
       form: fb.group(informativeModification.informativeModifyReason.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },

    {
      id: 'informative-modification-v2-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: RequestSummaryComponent,
      requireValidForm: true,
       form: fb.group({
         ...informativeModification.declaration.buildForm(),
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
