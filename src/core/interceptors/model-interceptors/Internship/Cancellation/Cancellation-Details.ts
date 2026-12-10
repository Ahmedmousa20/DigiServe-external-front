import { CancellationDetails } from "@shared/models/features/internship/Cancellation/forms/Cancellation-details";
import { ModelInterceptorContract } from "cast-response";

export class CancellationDetailsInterceptor implements ModelInterceptorContract<CancellationDetails> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: CancellationDetails): CancellationDetails {
    // Transform the BE nested structure into flat model

    return model;
  }
}
