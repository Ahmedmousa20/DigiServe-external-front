import { Validators } from "@angular/forms";

export class SummitParticipatingCountriesModel {
  declare fKCountryId: number;
  buildForm() {
    const {
    fKCountryId
    } = this;

    return {
    fKCountryId: [fKCountryId, Validators.required]
          
    };
  }
}