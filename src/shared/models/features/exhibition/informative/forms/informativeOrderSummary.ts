import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class OrderSummary {
  //  Group 6: informative Summary
  declare isFeesNonRefundableAfterApproval: boolean;
  declare confirmInformationAccuracy: boolean;
  declare agreeToTermsAndConditions: boolean;
  declare addedToElectronicPortalCalendar : boolean;
  /** Portal calendar attachments picked in AddEventToCalendarModalComponent */
  declare calenderDocs?: ServicesCalendarDoc[];
  /** Calendar declaration, accepted in AddEventToCalendarModalComponent */
  declare calenderDeclaration?: boolean;
  declare applicantNotesOnRequest?: string;
  buildForm() {
    const { isFeesNonRefundableAfterApproval, confirmInformationAccuracy, agreeToTermsAndConditions ,addedToElectronicPortalCalendar,applicantNotesOnRequest, calenderDocs, calenderDeclaration } = this;
    return {
      isFeesNonRefundableAfterApproval: [
        isFeesNonRefundableAfterApproval !== undefined ? isFeesNonRefundableAfterApproval : false,
        [Validators.requiredTrue],
      ],
      confirmInformationAccuracy: [
        confirmInformationAccuracy !== undefined ? confirmInformationAccuracy : false,
        [Validators.requiredTrue],
      ],
      agreeToTermsAndConditions: [
        agreeToTermsAndConditions !== undefined ? agreeToTermsAndConditions : false,
        [Validators.requiredTrue],
      ],
      // A request that already has calendar documents stored against it (a
      // request returned for completion of requirements, for instance) comes
      // back with them, so the box shows as ticked even if the flag is unset.
      addedToElectronicPortalCalendar:[
        (addedToElectronicPortalCalendar ?? false) || (calenderDocs?.length ?? 0) > 0,
        [],
      ],
      calenderDocs: [calenderDocs ?? []],
      // Required only together with the calendar: the modal cannot be saved
      // without it, and unticking the calendar resets it.
      calenderDeclaration: [calenderDeclaration ?? false],
      applicantNotesOnRequest: [
              applicantNotesOnRequest,
              [
                Validators.maxLength(CustomValidators.defaultLengths.DESC),
                Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
              ],
            ],
    };
  }

}
