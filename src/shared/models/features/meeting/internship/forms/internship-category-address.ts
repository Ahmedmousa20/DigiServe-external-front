import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { SharedMeetingCategoryAndTitle } from '../../meeting-shared-models/meeting-shared-category-and-title';

export class InternshipCategoryAndAddress extends SharedMeetingCategoryAndTitle {
  declare fkInternshipTypeId: number;
  declare professionalAccreditationNumber: string;
  declare organizationTechnicalVocationalInternshipDocId: string;
  override buildForm() {
    const form = super.buildForm() as any;
    form.fkInternshipTypeId = [this.fkInternshipTypeId, [Validators.required]];
    form.professionalAccreditationNumber = [this.professionalAccreditationNumber, []];
    form.organizationTechnicalVocationalInternshipDocId = [
      this.organizationTechnicalVocationalInternshipDocId,
      [],
    ];

    return form;
  }
}
