import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { CustomValidators } from '@/validators/custom-validators';
import { Gathering } from '@/models/features/gathering/gathering';

import { licenseType } from '@shared/models/features/gathering/forms/license-type';
import { eventDetails } from '@shared/models/features/gathering/forms/event-details';
import { GatheringModification } from '@shared/models/features/gathering/Modification/gatheringModification';
import { ApprovalStepComponent, DataPlaceStepComponent, ReasonStepComponent } from './steps';
import { ModificationReason } from '@shared/models/features/gathering/Modification/forms/ModificationReason';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModificationApproval } from '@shared/models/features/gathering/Modification/forms/ModificationApproval';
import { ModificationPlace } from '@shared/models/features/gathering/Modification/forms/ModificationPlace';
import { ModificationDate } from '@shared/models/features/gathering/Modification/forms/ModificationDate';
import { ModificationGeneralData } from '@shared/models/features/gathering/Modification/forms/generalData';

// Factory function to create gathering steps with forms
export function createGatheringModificationSteps(
  fb: FormBuilder,
  gatheringModification: GatheringModification = new GatheringModification()
) {
  const Place = new ModificationPlace();
  const reason = new ModificationReason();
  const Approval = new ModificationApproval();
  const Date = new ModificationDate();
  const generalData = new ModificationGeneralData();
  const lang = inject(TranslateService);

  return defineSteps([
    {
      id: 'requestEditDataAndPlaceModel',
      label: 'GATHERING.GATHERING_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: DataPlaceStepComponent,
      requireValidForm: true,
      form: fb.group({
        items: fb.array([
          fb.group(Place.buildForm()),
          fb.group(Date.buildForm()),
          fb.group(generalData.buildForm()),
        ]),
        pachedPlace: [null],
        pachedDate: [null],
        isDateChanged: [false],
        modifyLocation: [false],
        gatheringId: 0,
      }),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'requestModificationReasonModel',
      label: 'GATHERING.GATHERING_MODIFICATION.REASON',
      stepName: 'STEPS_MARK.STEP_2',
      component: ReasonStepComponent,
      requireValidForm: true,
      form: fb.group(reason.buildForm()),
      prime: {
        icon: 'pi pi-id-card',
        badge: '2',
        headerClass: 'step-header-2',
      },
    },
    {
      id: 'meetingRequestApprovalModel',
      label: 'GATHERING.GATHERING_MODIFICATION.REQUEST_SUMMARY',
      stepName: 'STEPS_MARK.STEP_3',
      component: ApprovalStepComponent,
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
