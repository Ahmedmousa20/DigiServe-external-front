import { Validators } from '@angular/forms';
import { licenseTypeInterceptor } from '@core/interceptors/model-interceptors/Internship/forms/license-type.interceptor';
import { noWhitespaceValidator } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

const { send, receive } = new licenseTypeInterceptor();

@InterceptModel({ send, receive })
export class licenseType {
  // meetingRequestCategoryAndAddressModel
  declare fkEconomicSectionId: number;
  declare fkInternshipTypeId: number;
  declare professionalAccreditationNumber: number;
  declare organizationTechnicalVocationalInternshipDocId: string;
  declare fkGroupId: number;
  declare fkCategoryId: number;
  declare fkActiveParticipantId: number;
  declare activeParticipantName: string;
  declare description: string;
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;
  declare issueDateGregorian: Date;
  declare issueAppointment: Date | string; // Time-only field (stored as Date for time picker compatibility)
  declare dueAppointment: Date | string;   // Time-only field (stored as Date for time picker compatibility)
  declare dueDateGregorian: Date;
  declare issueDateHijri: string;
  declare dueDateHijri: string;
  declare levelOfMediaCoverageIds: number[];
  declare fkParticipantTypeId: number;

  // Lookup properties for preview
  service?: any;
  economicSection?: any;
  group?: any;
  category?: any;
  activeParticipant?: any;
  levelOfMediaCoveragesSepratedByComma?: any;

  buildForm() {
    const {
      fkEconomicSectionId,
      fkInternshipTypeId,
      professionalAccreditationNumber,
      organizationTechnicalVocationalInternshipDocId,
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
      levelOfMediaCoverageIds,
      fkParticipantTypeId,
      issueAppointment,
      dueAppointment
    } = this;
    return {
      // Backend field names (exact match with JSON) - with BE validation rules
      fkEconomicSectionId: [fkEconomicSectionId, [Validators.required]],
      fkInternshipTypeId: [fkInternshipTypeId, [Validators.required]],
      professionalAccreditationNumber: [professionalAccreditationNumber, []],
      organizationTechnicalVocationalInternshipDocId: [organizationTechnicalVocationalInternshipDocId, []],
      fkGroupId: [fkGroupId, [Validators.required]],
      fkCategoryId: [fkCategoryId, [Validators.required]],
      fkActiveParticipantId: [fkActiveParticipantId, [Validators.required]],
      issueAppointment: [issueAppointment, [Validators.required]],
      dueAppointment: [dueAppointment, [Validators.required]],
      activeParticipantName: [activeParticipantName, [Validators.maxLength(250)]],
      description: [description, [Validators.required, Validators.maxLength(2000), noWhitespaceValidator()]],
      localAttendeesNumber: [localAttendeesNumber, [Validators.required, Validators.min(1)]],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.min(0)],
      ],
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      issueDateHijri: [issueDateHijri, []],
      dueDateHijri: [dueDateHijri, []],
      levelOfMediaCoverageIds: [levelOfMediaCoverageIds || [], [Validators.required]],
      fkParticipantTypeId: [fkParticipantTypeId, [Validators.required]],
    };
  }
}
