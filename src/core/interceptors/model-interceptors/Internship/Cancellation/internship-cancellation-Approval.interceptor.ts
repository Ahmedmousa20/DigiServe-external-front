import { ApprovalModel } from '@shared/models/features/internship/Cancellation/forms/ApprovalModel';
import { ModelInterceptorContract } from "cast-response";

export class InternshipCancellationApprovalInterceptor implements ModelInterceptorContract<ApprovalModel> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: ApprovalModel): ApprovalModel {
    // Transform the BE nested structure into flat model

    return model;
  }
}
