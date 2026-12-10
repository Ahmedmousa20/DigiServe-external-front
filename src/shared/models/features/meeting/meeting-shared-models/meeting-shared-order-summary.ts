import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

export class SharedMeetingOrderSummary {
  // meetingRequestApprovalModel
  declare conditionsAndTermsApproval: boolean;
  declare financialFeesApproval: boolean;
  declare informationCorrectApproval: boolean;
  // declare electronicPortalApproval?: boolean;

  declare applicantNotesOnRequest: string;

  buildForm() {
    const {
      conditionsAndTermsApproval,
      financialFeesApproval,
      informationCorrectApproval,
      applicantNotesOnRequest,
    } = this;

    return {
      // Backend field names (exact match with JSON)
      conditionsAndTermsApproval: [
        conditionsAndTermsApproval !== undefined ? conditionsAndTermsApproval : false,
        [Validators.requiredTrue],
      ],
      financialFeesApproval: [
        financialFeesApproval !== undefined ? financialFeesApproval : false,
        [Validators.requiredTrue],
      ],
      informationCorrectApproval: [
        informationCorrectApproval !== undefined ? informationCorrectApproval : false,
        [Validators.requiredTrue],
      ],
      // electronicPortalApproval: [
      //   electronicPortalApproval !== undefined ? electronicPortalApproval : false,
      //   // No validators - this field is optional/nullable
      // ],
      applicantNotesOnRequest: [
        applicantNotesOnRequest,
        [
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
    };
  }
}
