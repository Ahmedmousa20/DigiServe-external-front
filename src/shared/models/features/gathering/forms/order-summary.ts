import { orderSummaryInterceptor } from '@core/interceptors/model-interceptors/gathering/forms/order-summary.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new orderSummaryInterceptor();

@InterceptModel({ send, receive })
export class OrderSummary {
  // meetingRequestApprovalModel
  declare conditionsAndTermsApproval: boolean;
  declare financialFeesApproval: boolean;
  declare informationCorrectApproval: boolean;
  declare electronicPortalApproval?: boolean;

  buildForm() {
    const { conditionsAndTermsApproval, financialFeesApproval, informationCorrectApproval, electronicPortalApproval } = this;

    return {
      // Backend field names (exact match with JSON)
      conditionsAndTermsApproval: [
        conditionsAndTermsApproval !== undefined ? conditionsAndTermsApproval : false,
        [Validators.requiredTrue],
      ],
      financialFeesApproval: [
        financialFeesApproval !== undefined ? financialFeesApproval : false,
        [Validators.requiredTrue],
      ],
      informationCorrectApproval: [
        informationCorrectApproval !== undefined ? informationCorrectApproval : false,
        [Validators.requiredTrue],
      ],
      electronicPortalApproval: [
        electronicPortalApproval !== undefined ? electronicPortalApproval : false,
        // No validators - this field is optional/nullable
      ],
    };
  }
}
