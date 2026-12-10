import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { gatheringCancellationInterceptor } from '@/model-interceptors/gathering/Cancellation/gathering-cancellation.interceptor';
import { InterceptModel } from 'cast-response';
import { CancellationGeneralDataModel } from './forms/CancellationGeneralDataModel';
import { ApprovalModel } from './forms/ApprovalModel';
import { CancellationService } from '@/services/gathering/Cancellation/cancellation.service';


const { send, receive } = new gatheringCancellationInterceptor();

@InterceptModel({ send, receive })


export class GatheringCancellation extends BaseCrudModel<
  GatheringCancellation,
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