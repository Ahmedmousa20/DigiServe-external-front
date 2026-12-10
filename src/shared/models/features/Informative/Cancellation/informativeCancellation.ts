import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { workshopCancellationInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/workshop-cancellation.interceptor';
import { InformativeCancellationService } from '@core/services/Informative/Cancellation/informative-cancellation.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new workshopCancellationInterceptor();

@InterceptModel({ send, receive })
export class InformativeCancellation extends BaseCrudModel<
  InformativeCancellation,
  InformativeCancellationService
> {
  override $$__service_name__$$: string = 'InformativeCancellationService';

  constructor() {
    super();
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
  buildForm() {
    return {};
  }
}
