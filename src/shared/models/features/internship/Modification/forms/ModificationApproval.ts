import { Validators } from "@angular/forms";
import { ModificationApprovalInterceptor } from "@core/interceptors/model-interceptors/Internship/Modification/forms/ModificationApproval.interceptor";
import { InterceptModel } from "cast-response";

const { send, receive } = new ModificationApprovalInterceptor();
@InterceptModel({ send, receive })
export class ModificationApproval{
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
