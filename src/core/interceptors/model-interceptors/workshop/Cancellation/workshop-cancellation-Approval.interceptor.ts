import { ApprovalModel } from '@shared/models/features/workshop/Cancellation/forms/ApprovalModel';
import { Workshop } from '@shared/models/features/workshop/workshop';
import { ModificationApproval } from "@shared/models/features/workshop/Modification/forms/ModificationApproval";
import { ModelInterceptorContract } from "cast-response";

export class WorkshopCancellationApprovalInterceptor implements ModelInterceptorContract<ApprovalModel> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: ApprovalModel): ApprovalModel {
    // Transform the BE nested structure into flat model

    return model;
  }
}
