import { Validators } from '@angular/forms';
import { SharedMeetingEventDates } from '../../meeting-shared-models/meeting-shared-date';

export class LectureModificationDate extends SharedMeetingEventDates {

  override buildForm() {
    const form = super.buildForm() as any;
   delete form.dueDateHijri;
    delete form.dueDateGregorian;

    return form;
  }
}
