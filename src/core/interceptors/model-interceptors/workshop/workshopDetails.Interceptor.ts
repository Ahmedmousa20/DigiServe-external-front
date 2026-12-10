import { Workshop } from '@shared/models/features/workshop/workshop';
import { WorkShopDetails } from '@shared/models/features/workshop/workshop-details';
import { ModelInterceptorContract } from 'cast-response';

export class workshopDetailsInterceptor implements ModelInterceptorContract<WorkShopDetails> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    // const mappedModel = this.mapFormFieldsToBackend(model);

    return model;
  }

  receive(model: any): WorkShopDetails {
    // Transform the BE nested structure into flat model
    return model;
  }
}
