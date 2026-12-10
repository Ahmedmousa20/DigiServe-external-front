import { FormBuilder, Validators } from '@angular/forms';
import { EventDate } from '../../informative/forms/informativeEventDate';

export class ConsumptiveEventDate extends EventDate {
  declare filesResetOnce?: boolean;
  declare isEventHeldOnSeparateDays?: boolean;
  declare consumptiveDates?: any[];
  // these proprety will deleted in interceptor it use only for logic validation and ui rendering
  declare issueDateGregorianForConsumptiveDates?: Date;
  declare dueDateGregorianForConsumptiveDates?: Date;
  declare issueDateHijriForConsumptiveDates?: string;
  declare dueDateHijriForConsumptiveDates?: string;
  declare disabledConsumptiveDates?: [];
  declare totalDays?: number;
  declare totalPaymentValue?: number;

  override buildForm() {
    const form = super.buildForm() as any;
    form.filesResetOnce = [this.filesResetOnce ? this.filesResetOnce : false];
    form.isEventHeldOnSeparateDays = [
      this.isEventHeldOnSeparateDays ?? true,
    ];
    form.consumptiveDates = [this.consumptiveDates];
    form.totalDays = [this.totalDays];
    form.totalPaymentValue = [this.totalPaymentValue];
    form.issueDateGregorianForConsumptiveDates = [this.issueDateGregorianForConsumptiveDates];
    form.dueDateGregorianForConsumptiveDates = [this.dueDateGregorianForConsumptiveDates];
    form.issueDateHijriForConsumptiveDates = [this.issueDateHijriForConsumptiveDates];
    form.dueDateHijriForConsumptiveDates = [this.dueDateHijriForConsumptiveDates];
    form.disabledConsumptiveDates = [this.disabledConsumptiveDates];
    return form;
  }
}
