import { agreementRequiredValidator } from '@shared/validators/custom-validators';

export class SharedMeetingModifyTerms {
  // meetingRequestApprovalModel
  declare conditionsAndTermsApproval: boolean;
  declare financialFeesApproval: boolean;
  declare informationCorrectApproval: boolean;
  declare electronicPortalApproval?: boolean;

  buildForm() {
    const { conditionsAndTermsApproval, financialFeesApproval, informationCorrectApproval, electronicPortalApproval } = this;

    return {
      // Backend field names (exact match with JSON)
      conditionsAndTermsApproval: [
        conditionsAndTermsApproval !== undefined ? conditionsAndTermsApproval : false,
        [agreementRequiredValidator()],
      ],
      financialFeesApproval: [
        financialFeesApproval !== undefined ? financialFeesApproval : false,
        [agreementRequiredValidator()],
      ],
      informationCorrectApproval: [
        informationCorrectApproval !== undefined ? informationCorrectApproval : false,
        [agreementRequiredValidator()],
      ],
      electronicPortalApproval: [
        electronicPortalApproval !== undefined ? electronicPortalApproval : false,
        // No validators - this field is optional/nullable
      ],
    };
  }
}
