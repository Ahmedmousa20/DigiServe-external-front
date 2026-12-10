import { Validators } from '@angular/forms';

export class confirmOtp {
  declare email: string;
  declare otp: string;

  buildForm() {
    const { email, otp } = this;
    return {
      email: [email, [Validators.required]],
      otp: [otp, [Validators.required]],
    };
  }
}
