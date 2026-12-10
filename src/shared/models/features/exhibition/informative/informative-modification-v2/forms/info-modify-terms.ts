import { agreementRequiredValidator } from '@shared/validators/custom-validators';
import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class InformativeModifyTerms {
   //  Group 3: event-date
   declare isFeesNonRefundable: boolean;
   declare isCorrectInfo: boolean;
   declare isTermsAndConditions: boolean;
   declare addedToElectronicPortalCalendar?: boolean;
   /** Portal calendar attachments picked in AddEventToCalendarModalComponent */
   declare calenderDocs?: ServicesCalendarDoc[];

 buildForm() {
    const {
      isFeesNonRefundable,
      isCorrectInfo,
      isTermsAndConditions,
      // addedToElectronicPortalCalendar,
      // calenderDocs,
    } = this;
    return {
      isFeesNonRefundable: [isFeesNonRefundable, [agreementRequiredValidator()]],
      isCorrectInfo: [isCorrectInfo, [agreementRequiredValidator()]],
      isTermsAndConditions: [isTermsAndConditions, [agreementRequiredValidator()]],
      // The portal calendar is switched off for modification requests.
      // A modification returned for completion of requirements comes back with the
      // calendar documents it was submitted with, so the box shows as ticked.
      // addedToElectronicPortalCalendar: [
      //   (addedToElectronicPortalCalendar ?? false) || (calenderDocs?.length ?? 0) > 0,
      // ],
      // calenderDocs: [calenderDocs ?? []],
    };
  }
}
