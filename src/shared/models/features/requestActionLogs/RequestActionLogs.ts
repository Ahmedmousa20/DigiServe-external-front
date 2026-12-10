import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { RequestActionLogsInterceptor } from '@core/interceptors/RequestActionLogs/RequestActionLogs.Interceptor';
import { RequestActionLogsService } from '@core/services/requestActionLogs/request-action-logs.service';

import { InterceptModel } from 'cast-response';

const { send, receive } = new RequestActionLogsInterceptor();

@InterceptModel({ send, receive })
export class RequestActionLogs extends BaseCrudModel<RequestActionLogs, RequestActionLogsService> {
  override $$__service_name__$$: string = 'RequestActionLogsService';

  // Root level properties only
  declare applicantLastLog: any;
  declare employeesLastlog: any;

  constructor() {
    super();
  }




}
