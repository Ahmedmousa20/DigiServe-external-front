import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { SharedMeetingCategoryAndTitle } from '../../meeting-shared-models/meeting-shared-category-and-title';

export class LectureCategoryAndAddress extends SharedMeetingCategoryAndTitle {
  override buildForm() {
    const form = super.buildForm() as any;
    delete form.dueDateHijri;
    delete form.dueDateGregorian;

    return form;
  }
}
