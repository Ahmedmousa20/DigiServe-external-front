import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { ModelInterceptorContract } from 'cast-response';
export class ApplicantInboxInterceptor implements ModelInterceptorContract<ApplicantInboxRequest> {
  receive(model: ApplicantInboxRequest): ApplicantInboxRequest {
    return model;
  }
  send(model: Partial<ApplicantInboxRequest>): Partial<ApplicantInboxRequest> {
    return model;
  }
}
