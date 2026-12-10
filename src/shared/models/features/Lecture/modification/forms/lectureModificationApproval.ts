import { Validators } from "@angular/forms";
import { LectureModificationApprovalInterceptor } from "@core/interceptors/model-interceptors/lecture/modification/forms/lectureModificationApproval.interceptor";
import { InterceptModel } from "cast-response";

const { send, receive } = new LectureModificationApprovalInterceptor();
@InterceptModel({ send, receive })
export class LectureModificationApproval{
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
