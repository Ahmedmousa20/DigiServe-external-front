
import { ModelInterceptorContract } from 'cast-response';
import { RequestActionLogs } from '@shared/models/features/requestActionLogs/RequestActionLogs';

export class RequestActionLogsInterceptor implements ModelInterceptorContract<RequestActionLogs> {
  send(model: any): any {

    return model;
  }

  receive(model: any): RequestActionLogs {
    return model;
}


}
