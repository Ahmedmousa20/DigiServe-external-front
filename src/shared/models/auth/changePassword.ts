import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';

export class ChangePassword {
  declare newPassword: string;
  declare confirmPassword: string;
  declare email: string;

  buildForm() {
    const { newPassword, confirmPassword, email } = this;
    return {
      newPasword: [newPassword, [Validators.required,CustomValidators.pattern('PASSWORD')]],
      confirmedNewPassword: [confirmPassword, [Validators.required]],
    };
  }
}
