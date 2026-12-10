import { Validators } from '@angular/forms';

export class ConsumptiveModifyToggle {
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
