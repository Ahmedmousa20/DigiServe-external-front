import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { CancellationGeneralDataModel } from './forms/CancellationGeneralDataModel';
import { ApprovalModel } from './forms/ApprovalModel';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { workshopCancellationInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/workshop-cancellation.interceptor';


const { send, receive } = new workshopCancellationInterceptor();

@InterceptModel({ send, receive })


export class LectureCancellation extends BaseCrudModel<
  LectureCancellation,
  CancellationService
> {
  override $$__service_name__$$: string = 'CancellationService';
  declare CancellationGeneralDataModel: CancellationGeneralDataModel;
  declare MeetingRequestApprovalModel: ApprovalModel;
  constructor() {
    super();
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
    buildForm() {
        const generalDataModel = new CancellationGeneralDataModel();
        const approvalModel = new ApprovalModel();

      return {
        cancellationGeneralDataModel: generalDataModel.buildForm(),
        MeetingRequestApprovalModel: approvalModel.buildForm(),
      };
    }
}
