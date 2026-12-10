import { FormBuilder } from '@angular/forms';
import { LectureModificationReason } from './Lecture/modification/forms/lectureModificationReason';
import { CommercialModifyReason } from './exhibition/commercial/commercial-modification/forms/comm-modify-reason';
import { ConsumptiveModifyReason } from './exhibition/consumptive/consumptive-modification/forms/consumptive-modify-reason';
import { ReasonModificationModel } from './exhibition/informative-modification/reason-modification-model';
import { InformativeModifyReason } from './exhibition/informative/informative-modification-v2/forms/info-modify-reason';
import { ModificationReason as GatheringModificationReason } from './gathering/Modification/forms/ModificationReason';
import { ModificationReason as InternshipModificationReason } from './internship/Modification/forms/ModificationReason';
import { SharedMeetingModifyReason } from './meeting/meeting-shared-models/meeting-shared-modify-reason';
import { AccompanyingConsumptiveModifyReason } from './summit/accompanying-consumptive/accompanying-consumptive-modification/forms/accompanying-consumptive-modify-reason';
import { ConferenceModifyReason } from './summit/conference/conference-modification/conferences/conference-modify-reason';
import { ForumModifyReason } from './summit/forum/forum-modification/forums/forum-modify-reason';

describe('Edit Request reason forms', () => {
  const formBuilder = new FormBuilder();
  const reasonModels = [
    CommercialModifyReason,
    ConsumptiveModifyReason,
    InformativeModifyReason,
    ConferenceModifyReason,
    ForumModifyReason,
    AccompanyingConsumptiveModifyReason,
    SharedMeetingModifyReason,
    GatheringModificationReason,
    InternshipModificationReason,
    LectureModificationReason,
    ReasonModificationModel,
  ];

  for (const ReasonModel of reasonModels) {
    it(`${ReasonModel.name} requires a non-blank reason of 3–250 characters`, () => {
      const model = new ReasonModel();
      model.editReason = '     ';
      const form = formBuilder.group(model.buildForm());
      const reason = form.get('editReason')!;

      expect(form.invalid).toBeTrue();
      expect(reason.errors).toEqual({ required: true });

      for (const value of ['', ' \t\n', ' '.repeat(4001)]) {
        reason.setValue(value);
        expect(reason.errors).toEqual({ required: true });
      }

      reason.setValue('ab');
      expect(reason.getError('minlength')).toEqual({ requiredLength: 3, actualLength: 2 });

      for (const length of [251, 4001]) {
        reason.setValue('a'.repeat(length));
        expect(reason.getError('maxlength')).toEqual({ requiredLength: 250, actualLength: length });
      }

      for (const value of ['سبب', 'تغيير الموعد', 'a'.repeat(250)]) {
        reason.setValue(value);
        expect(form.valid).toBeTrue();
      }
    });
  }
});
