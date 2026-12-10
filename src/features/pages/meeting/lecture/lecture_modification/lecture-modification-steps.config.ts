import { FormBuilder, Validators } from '@angular/forms';
import { defineSteps } from '@shared/components/stepper/stepper.types';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LectureModificationPlace } from '@shared/models/features/Lecture/modification/forms/lectureModificationPlace';
import { LectureModificationReason } from '@shared/models/features/Lecture/modification/forms/lectureModificationReason';
import { LectureModificationApproval } from '@shared/models/features/Lecture/modification/forms/lectureModificationApproval';
import { LectureModificationDate } from '@shared/models/features/Lecture/modification/forms/lectureModificationDate';
import { LectureModificationGeneralData } from '@shared/models/features/Lecture/modification/forms/lectureGeneralData';
import { ApprovalStepComponent, DataPlaceStepComponent, ReasonStepComponent } from './steps';
import { LectureModification } from '@shared/models/features/Lecture/modification/lectureModificationI';

// Factory function to create Lecture steps with forms
export function createLectureModificationSteps(
  fb: FormBuilder,
  lectureModification: LectureModification = new LectureModification()
) {
  const Place = new LectureModificationPlace();
  const reason = new LectureModificationReason();
  const Approval = new LectureModificationApproval();
  const Date = new LectureModificationDate();
  const generalData = new LectureModificationGeneralData();
  const lang = inject(TranslateService);

  return defineSteps([
    {
      id: 'requestEditDataAndPlaceModel',
      label: 'WORKSHOP_MODIFICATION.DATA_PLACE',
      stepName: 'STEPS_MARK.STEP_1',
      component: DataPlaceStepComponent,
      requireValidForm: false,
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
        LectureId: 0,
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
