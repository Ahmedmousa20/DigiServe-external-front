import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class EventAttendance {
  //  Group 2: event-attendance
  declare localAttendeesNumber: number;
  declare internationalAttendeesNumber: number;
  declare informativeTargetGroups?: any[];
  declare groupName: string;
  declare paymentValue: string;
  declare informativePaymentMethods?: any[];
  declare otherPaymentMethod?: string;
  declare hasFees: boolean;

  buildForm() {
    const {
      localAttendeesNumber,
      internationalAttendeesNumber,
      informativeTargetGroups,
      groupName,
      paymentValue,
      informativePaymentMethods,
      otherPaymentMethod,
      hasFees,
    } = this;

    return {
      localAttendeesNumber: [
        localAttendeesNumber,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS), Validators.min(1)],
      ],
      internationalAttendeesNumber: [
        internationalAttendeesNumber,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS), ],
      ],
      informativeTargetGroups: [informativeTargetGroups, [Validators.required]],
      // required is toggled with the "other" target group; whitespace only shows "required"
      groupName: [groupName, [notBlank()]],
      paymentValue: [paymentValue, [Validators.min(0), Validators.required]],
      informativePaymentMethods: [informativePaymentMethods],
      otherPaymentMethod: [
        otherPaymentMethod,
        [
          Validators.required,
          // CustomValidators.pattern('MIN_NUM_1_9'),
          // Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
        ],
      ],
      hasFees: [hasFees ? hasFees : true],
    };
  }
}
