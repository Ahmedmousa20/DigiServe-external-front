import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { RequiredWithTrim } from '@core/app-configs/required-with-tirm';
import { CustomValidators } from '@shared/validators/custom-validators';

export class SharedMeetingCategoryAndTitle {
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
  declare issueAppointment?: Date | null; // Time-only field (moved from eventDetails)
  declare dueAppointment?: Date | null; // Time-only field (moved from eventDetails)
  declare meetingMediaCoverageLevels?: any[];
  declare fkParticipantTypeId?: number;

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
      meetingMediaCoverageLevels,
      fkParticipantTypeId,
    } = this;
    return {
      // Backend field names (exact match with JSON) - with BE validation rules
      fkEconomicSectionId: [fkEconomicSectionId, [Validators.required]],
      fkGroupId: [fkGroupId, [Validators.required]],
      fkCategoryId: [fkCategoryId, [Validators.required]],
      fkActiveParticipantId: [fkActiveParticipantId, [Validators.required ]],
      activeParticipantName: [
        activeParticipantName,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      description: [description, [RequiredWithTrim,
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
      ]],
      localAttendeesNumber: [localAttendeesNumber,[Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),Validators.min(1)],
],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.min(0), Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      issueDateGregorian: [issueDateGregorian, [Validators.required]],
      dueDateGregorian: [dueDateGregorian, [Validators.required]],
      issueDateHijri: [issueDateHijri, []],
      dueDateHijri: [dueDateHijri, []],
      issueAppointment: [issueAppointment, [Validators.required]],
      dueAppointment: [dueAppointment, [Validators.required]],
      meetingMediaCoverageLevels: [meetingMediaCoverageLevels || [], [Validators.required]],
      fkParticipantTypeId: [fkParticipantTypeId, [Validators.required]],
    };
  }
}
