import { ApprovalModel } from '@shared/models/features/gathering/Cancellation/forms/ApprovalModel';
import { GatheringReadModel } from '@shared/models/features/gathering/gathering/gathering-readmodel';
import { ModificationApproval } from "@shared/models/features/gathering/Modification/forms/ModificationApproval";
import { ModelInterceptorContract } from "cast-response";

export class GatheringCancellationApprovalInterceptor implements ModelInterceptorContract<ApprovalModel> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: ApprovalModel): ApprovalModel {
    // Transform the BE nested structure into flat model

    return model;
  }
}
