import { Validators } from '@angular/forms';

export class AccompanyingConsumptiveModifyToggle {
  //  Group 3: event-date
  declare isDateChanged: boolean;
  declare isPlaceChanged: boolean;

  buildForm() {
    const { isDateChanged, isPlaceChanged } = this;
    return {
      isDateChanged: [isDateChanged],
      isPlaceChanged: [isPlaceChanged],
    };
  }
}
