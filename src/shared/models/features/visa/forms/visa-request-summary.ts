import { Validators } from '@angular/forms';

export class VisaRequestSummary {
  confirmInformationAccuracy!: boolean;
  agreeToTermsAndConditions!: boolean;

  buildForm() {
    return {
      confirmInformationAccuracy: [
        this.confirmInformationAccuracy !== undefined ? this.confirmInformationAccuracy : false,
        [Validators.requiredTrue],
      ],
      agreeToTermsAndConditions: [
        this.agreeToTermsAndConditions !== undefined ? this.agreeToTermsAndConditions : false,
        [Validators.requiredTrue],
      ],
    };
  }
}
