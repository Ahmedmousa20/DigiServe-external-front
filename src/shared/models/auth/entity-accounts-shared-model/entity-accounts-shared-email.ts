import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";

export class EntityAccountsSharedEmail {
  declare email?: string;
// this will remove in iterceptor and configration comp
  declare isVerified?: boolean;
  buildForm() {
    const {} = this;
    return {
      email: [this.email, [Validators.required, CustomValidators.pattern('EMAIL')]],
     isVerified: [this.isVerified ? this.isVerified : false]};
  }
}
