import { SharedSummitEventAttendence } from '../../summit-shared-model/summit-shared-event-attendence';

export class SeminarAttendance extends SharedSummitEventAttendence {
  override buildForm(): any {
    const form = super.buildForm() as any;
    delete form.otherPaymentMethod;
    delete form.summitPaymentMethods;
    return form;
  }
}
