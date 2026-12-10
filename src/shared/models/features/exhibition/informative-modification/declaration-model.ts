import { Validators } from '@angular/forms';

export class DeclarationModel {
  declare isFeesNonRefundable: boolean;
  declare isCorrectInfo: boolean;
  declare isTermsAndConditions: boolean;

  buildForm() {
    const { isFeesNonRefundable, isCorrectInfo, isTermsAndConditions } = this;
    return {
      isFeesNonRefundable: [isFeesNonRefundable, Validators.requiredTrue],
      isCorrectInfo: [isCorrectInfo, Validators.requiredTrue],
      isTermsAndConditions: [isTermsAndConditions, Validators.requiredTrue],
    };
  }
}
