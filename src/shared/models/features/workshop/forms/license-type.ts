import { licenseTypeInterceptor } from '@core/interceptors/model-interceptors/workshop/forms/license-type.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { RequiredWithTrim } from '@core/app-configs/required-with-tirm';

const { send, receive } = new licenseTypeInterceptor();

@InterceptModel({ send, receive })
export class licenseType {
  // meetingRequestCategoryAndAddressModel
  declare fkEconomicSectionId: number;
  declare fkGroupId: number;
  declare fkCategoryId: number;
  declare fkActiveParticipantId: number;
  declare activeParticipantName: string;
  declare description: string;
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;
  declare issueDateGregorian: Date;
  declare dueDateGregorian: Date;
  declare issueDateHijri: string;
  declare dueDateHijri: string;
  declare issueAppointment: Date; // Time-only field (moved from eventDetails)
  declare dueAppointment: Date;   // Time-only field (moved from eventDetails)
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
      issueDateGregorian,
      dueDateGregorian,
      issueDateHijri,
      dueDateHijri,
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
      description: [description, [RequiredWithTrim, Validators.maxLength(2000)]],
      localAttendeesNumber: [localAttendeesNumber, [Validators.required, Validators.min(1)]],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.min(0)],
      ],
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      issueDateHijri: [issueDateHijri, []],
      dueDateHijri: [dueDateHijri, []],
      issueAppointment: [issueAppointment, [Validators.required]],
      dueAppointment: [dueAppointment, [Validators.required]],
      levelOfMediaCoverageIds: [levelOfMediaCoverageIds || [], [Validators.required]],
      fkParticipantTypeId: [fkParticipantTypeId, [Validators.required]],
    };
  }
}
