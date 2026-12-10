import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";

export class EntitySharedAccountData {
  declare websiteUrl?: string;
  declare phone?: string;
  buildForm() {
    const {} = this;
    return {
      websiteUrl: [this.websiteUrl, [Validators.required, CustomValidators.pattern('URL')]],
      phone: [this.phone, []],
    };
  }
}
