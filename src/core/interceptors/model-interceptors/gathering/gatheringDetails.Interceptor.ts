import { Gathering } from '@/models/features/gathering/gathering';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
import { ModelInterceptorContract } from 'cast-response';

export class gatheringDetailsInterceptor implements ModelInterceptorContract<GatheringDetails> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    // const mappedModel = this.mapFormFieldsToBackend(model);

    return model;
  }

  receive(model: any): GatheringDetails {
    // Transform the BE nested structure into flat model
    return model;
  }
}