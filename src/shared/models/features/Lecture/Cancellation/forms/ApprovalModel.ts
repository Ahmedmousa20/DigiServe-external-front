import { WorkshopCancellationApprovalInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/workshop-cancellation-Approval.interceptor';
import { Validators } from "@angular/forms";
import { InterceptModel } from "cast-response";

const { send, receive } = new WorkshopCancellationApprovalInterceptor();
@InterceptModel({ send, receive })
export class ApprovalModel{
   financialFeesApproval = null;
   informationCorrectApproval = null;
   conditionsAndTermsApproval = null;
  buildForm() {
        const {
      financialFeesApproval,
      informationCorrectApproval,
      conditionsAndTermsApproval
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

    };
  }
}
