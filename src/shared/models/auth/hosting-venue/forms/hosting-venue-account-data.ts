import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";

export class HostingVenueAccountData {
  declare websiteUrl?: string;
  declare phone?: string;
  buildForm() {
    const {} = this;
    return {
      websiteUrl: [this.websiteUrl, [CustomValidators.pattern('URL')]],
      phone: [this.phone, []],
    };
  }
}
