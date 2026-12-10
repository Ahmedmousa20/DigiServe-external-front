import { InternshipDetails } from '@shared/models/features/internship/internship-details';
import { ModelInterceptorContract } from 'cast-response';

export class InternshipDetailsInterceptor implements ModelInterceptorContract<InternshipDetails> {
  send(model: any): any {
    // Map form fields to backend fields and transform to BE expected structure
    // const mappedModel = this.mapFormFieldsToBackend(model);

    return model;
  }

  receive(model: any): InternshipDetails {
    // Transform the BE nested structure into flat model
    return model;
  }
}
