import { Validators } from "@angular/forms";

export class HostingVenueAcceptanceData {
  declare rulesAndConditionsAcceptance?: boolean;
  buildForm() {
    const {rulesAndConditionsAcceptance} = this;
    return {
      rulesAndConditionsAcceptance: [
        rulesAndConditionsAcceptance !== undefined ? rulesAndConditionsAcceptance : false,
        [Validators.requiredTrue],
      ],
    };
  }
}
