import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';

export class OtpSendRequest {
  declare email: string;

  buildForm() {
    const { email } = this;
    return {
      email: [email, [Validators.required, CustomValidators.pattern('EMAIL')]],
    };
  }
}
