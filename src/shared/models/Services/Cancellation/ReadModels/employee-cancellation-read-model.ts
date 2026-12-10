// employee-cancellation-read-model.ts
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { CancellationReadModel } from './cancellation-read-model';
import { CancellationBaseRequest } from './cancellation-base-request';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { ApplicantCancellationInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/applicant-cancellation.Interceptor';
import { RequestActionLog } from '../../workshops/modification/readModels/request-action-log';
import { ApplicantInboxRequest } from '../../applicantInboxRequest';


@InterceptModel(new ApplicantCancellationInterceptor())
export class EmployeeCancellationReadModel extends BaseCrudModel<
  EmployeeCancellationReadModel,
  CancellationService
> {
  $$__service_name__$$ = 'CancellationService';

  cancellationReadModel!: CancellationReadModel;
  baseRequest!: CancellationBaseRequest;
  declare requestActionLogs: RequestActionLog[];
  declare inbox: ApplicantInboxRequest;
  declare parentInbox: any;
  constructor() {
    super();
  }
}
