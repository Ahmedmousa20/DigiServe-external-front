import { ModelInterceptorContract } from 'cast-response';
import { ApplyJob } from '@shared/models/master/apply-job/apply-job';

export class ApplyJobInterceptor implements ModelInterceptorContract<ApplyJob> {
  receive(model: ApplyJob): ApplyJob {
    // Here you can modify the model after receiving it from the server
    return model;
  }
  send(model: Partial<ApplyJob>): Partial<ApplyJob> {
    delete (model as any)['languageService'];
    return model;
  }
}
