export class MeetingRequestApproval {
   declare conditionsAndTermsApproval: boolean;
  declare financialFeesApproval: boolean;
  declare informationCorrectApproval: boolean;
  declare electronicPortalApproval: boolean;

  constructor() {
    this.conditionsAndTermsApproval = false;
    this.financialFeesApproval = false;
    this.informationCorrectApproval = false;
    this.electronicPortalApproval = false;
  }

  isValid(): boolean {
    return (
      this.conditionsAndTermsApproval &&
      this.financialFeesApproval &&
      this.informationCorrectApproval &&
      this.electronicPortalApproval
    );
  }
}
