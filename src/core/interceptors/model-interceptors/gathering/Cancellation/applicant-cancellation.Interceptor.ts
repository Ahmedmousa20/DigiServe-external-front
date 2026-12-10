// applicant-cancellation.interceptor.ts
import type { EmployeeCancellationReadModel } from '@shared/models/Services/Cancellation/ReadModels/employee-cancellation-read-model';
import { ModelInterceptorContract } from 'cast-response';

export class ApplicantCancellationInterceptor
  implements ModelInterceptorContract<EmployeeCancellationReadModel>
{
  send(model: Partial<EmployeeCancellationReadModel>): Partial<EmployeeCancellationReadModel> {
    delete (model as any).languageService;
    delete (model as any).urlService;
    delete (model as any).http;

    return model;
  }

  receive(model: EmployeeCancellationReadModel): EmployeeCancellationReadModel {
    return model;
  }
}
