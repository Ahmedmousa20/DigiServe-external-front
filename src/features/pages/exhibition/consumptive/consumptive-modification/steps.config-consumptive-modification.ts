import { FormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { defineSteps } from '@shared/components/stepper';
import { ConsumptiveModification } from '@shared/models/features/exhibition/consumptive/consumptive-modification/consumptive-modification';
import { EditRequestDataComponent } from './steps/edit-request-data/edit-request-data.component';
import { EditReasonComponent } from './steps/edit-reason/edit-reason.component';
import { RequestSummaryComponent } from './steps/request-summary/request-summary.component';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';
import { consumptivePeriodOrderValidator } from '../consumptive-period-order.validator';

// Factory function to create steps with forms
export function createConsumptiveModificationSteps(
  fb: FormBuilder,
  consumptiveModification: ConsumptiveModification = new ConsumptiveModification(),
  translate: TranslateService
) {
  return defineSteps([
    {
      id: 'consumptive-modification-event-request',
      label: 'INFORMATIVE.EVENT_DAYS',
      stepName: 'STEPS_MARK.STEP_1',
      component: EditRequestDataComponent,
      requireValidForm: true,
      form: fb.group(
        {
          ...consumptiveModification.consumptiveDate.buildForm(),
          ...consumptiveModification.consumptivePlace.buildForm(),
          ...consumptiveModification.consumptiveModifyToggle.buildForm(),
        },
        { validators: consumptivePeriodOrderValidator }
      ),
      prime: {
        icon: 'pi pi-user',
        badge: '3',
        headerClass: 'step-header-3',
      },
    },
    {
      id: 'consumptive-modification-event-reason',
      label: 'INFORMATIVE.HOST_VENUE',
      stepName: 'STEPS_MARK.STEP_2',
      component: EditReasonComponent,
      requireValidForm: true,
      form: fb.group(consumptiveModification.consumptiveModifyReason.buildForm()),
      prime: {
        icon: 'pi pi-check-circle',
        badge: '5',
        headerClass: 'step-header-5',
      },
    },

    {
      id: 'consumptive-modification-order-summary',
      label: 'INFORMATIVE.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: RequestSummaryComponent,
      requireValidForm: true,
      form: fb.group({
        ...consumptiveModification.declaration.buildForm(),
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
