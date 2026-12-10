import { ModelInterceptorContract } from "cast-response";
import { CancellationGeneralDataModel } from '@shared/models/features/internship/Cancellation/forms/CancellationGeneralDataModel';

export class CancellationGeneralDataInterceptor implements ModelInterceptorContract<CancellationGeneralDataModel> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    return model;
  }



  receive(model: CancellationGeneralDataModel): CancellationGeneralDataModel {
    // Transform the BE nested structure into flat model

    return model;
  }
}
