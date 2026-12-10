import { LectureLicenseTypeInterceptor } from '@core/interceptors/model-interceptors/lecture/new/forms/lecture-license-type.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureLicenseTypeInterceptor();

@InterceptModel({ send, receive })
export class LecturelicenseType {
  // meetingRequestCategoryAndAddressModel
  declare fkEconomicSectionId: number;
  declare fkGroupId: number;
  declare fkCategoryId: number;
  declare fkActiveParticipantId: number;
  declare activeParticipantName: string;
  declare description: string;
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;
  declare lectureDate: Date;
  declare lectureDateeHijri: string;
  declare issueAppointment: Date; // Time-only field (stored as Date for time picker compatibility)
  declare dueAppointment: Date | null | string; // Time-only field (stored as Date for time picker compatibility)
  declare levelOfMediaCoverageIds: number[];
  declare fkParticipantTypeId: number;

  buildForm() {
    const {
      fkEconomicSectionId,
      fkGroupId,
      fkCategoryId,
      fkActiveParticipantId,
      activeParticipantName,
      description,
      localAttendeesNumber,
      internationalAttendeesNumber,
      lectureDate,
      lectureDateeHijri,
      issueAppointment,
      dueAppointment,
      levelOfMediaCoverageIds,
      fkParticipantTypeId,
    } = this;
    return {
      // Backend field names (exact match with JSON) - with BE validation rules
      fkEconomicSectionId: [fkEconomicSectionId, [Validators.required]],
      fkGroupId: [fkGroupId, [Validators.required]],
      fkCategoryId: [fkCategoryId, [Validators.required]],
      fkActiveParticipantId: [fkActiveParticipantId, [Validators.required]],
      activeParticipantName: [activeParticipantName, [Validators.maxLength(250)]],
      description: [description, [Validators.required, Validators.maxLength(2000)]],
      localAttendeesNumber: [localAttendeesNumber, [Validators.required, Validators.min(1)]],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.min(0)],
      ],
      lectureDate: [lectureDate, [Validators.required]],
      lectureDateeHijri: [lectureDateeHijri, []],
      issueAppointment: [issueAppointment, [Validators.required]],
      dueAppointment: [dueAppointment, [Validators.required]],
      levelOfMediaCoverageIds: [levelOfMediaCoverageIds || [], [Validators.required]],
      fkParticipantTypeId: [fkParticipantTypeId, [Validators.required]],
    };
  }
}
