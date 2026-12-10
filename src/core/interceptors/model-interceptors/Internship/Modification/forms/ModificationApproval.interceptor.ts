import { ModificationApproval } from "@shared/models/features/internship/Modification/forms/ModificationApproval";
import { ModelInterceptorContract } from "cast-response";

export class ModificationApprovalInterceptor implements ModelInterceptorContract<ModificationApproval> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: ModificationApproval): ModificationApproval {
    // Transform the BE nested structure into flat model

    return model;
  }
}
