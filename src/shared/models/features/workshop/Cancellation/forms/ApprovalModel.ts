import { WorkshopCancellationApprovalInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/workshop-cancellation-Approval.interceptor';
import { Validators } from "@angular/forms";
import { InterceptModel } from "cast-response";
import { CustomValidators } from '@shared/validators/custom-validators';

const { send, receive } = new WorkshopCancellationApprovalInterceptor();
@InterceptModel({ send, receive })
export class ApprovalModel{
   financialFeesApproval = null;
   informationCorrectApproval = null;
   conditionsAndTermsApproval = null;
   applicantNotesOnRequest = null;
  buildForm() {
        const {
      financialFeesApproval,
      informationCorrectApproval,
      conditionsAndTermsApproval,
      applicantNotesOnRequest
    } = this;
    return {
      financialFeesApproval: [
        financialFeesApproval,
        [Validators.requiredTrue],
      ],
      informationCorrectApproval: [
        informationCorrectApproval,
        [Validators.requiredTrue],
      ],
      conditionsAndTermsApproval: [
        conditionsAndTermsApproval,
        [Validators.requiredTrue],
      ],
      applicantNotesOnRequest: [
        applicantNotesOnRequest,
        [
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.maxLength(CustomValidators.defaultLengths.DESC),
        ],
      ],

    };
  }
}
