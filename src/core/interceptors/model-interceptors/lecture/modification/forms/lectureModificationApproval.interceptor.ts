import { LectureModificationApproval } from "@shared/models/features/Lecture/modification/forms/lectureModificationApproval";
import { ModelInterceptorContract } from "cast-response";

export class LectureModificationApprovalInterceptor implements ModelInterceptorContract<LectureModificationApproval> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: LectureModificationApproval): LectureModificationApproval {
    // Transform the BE nested structure into flat model

    return model;
  }
}
