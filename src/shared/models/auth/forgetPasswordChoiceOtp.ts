import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from "@angular/forms";

export class ForgetPasswordChoiceOtp{
  declare phoneNumber: string;
  declare email: string;

  buildForm() {
    const { phoneNumber, email} = this;
    return {
      phoneNumber: [phoneNumber],
      email: [email],
    };
  }
}
