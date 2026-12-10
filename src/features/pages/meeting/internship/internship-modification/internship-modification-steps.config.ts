import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { InternshipModification } from '@shared/models/features/internship/Modification/internshipModification';
import { ApprovalStepComponent, DataPlaceStepComponent, ReasonStepComponent } from './steps';
import { ModificationReason } from '@shared/models/features/internship/Modification/forms/ModificationReason';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModificationApproval } from '@shared/models/features/internship/Modification/forms/ModificationApproval';
import { ModificationPlace } from '@shared/models/features/internship/Modification/forms/ModificationPlace';
import { ModificationDate } from '@shared/models/features/internship/Modification/forms/ModificationDate';
import { ModificationGeneralData } from '@shared/models/features/internship/Modification/forms/generalData';

// Factory function to create workshop steps with forms
export function createInternshipModificationSteps(
  fb: FormBuilder,
  internshipModification: InternshipModification = new InternshipModification()
) {
  const Place = new ModificationPlace();
  const reason = new ModificationReason();
  const Approval = new ModificationApproval();
  const Date = new ModificationDate();
  const generalData = new ModificationGeneralData();
  const lang = inject(TranslateService);
  generalData.id = internshipModification.MeetingRequestModificationGeneralDataModel?.id ?? null;
  generalData.fkParentId = internshipModification.MeetingRequestModificationGeneralDataModel?.fkParentId ?? null;

  return defineSteps([
    {
      id: 'requestEditDataAndPlaceModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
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
        internshipId: 0,
      }),
      prime: {
        icon: 'pi pi-id-card',
        badge: '1',
        headerClass: 'step-header-1',
      },
    },
    {
      id: 'requestModificationReasonModel',
      label: 'WORKSHOP_MODIFICATION.REASON',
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
      label: 'WORKSHOP_MODIFICATION.REQUEST_SUMMARY',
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
