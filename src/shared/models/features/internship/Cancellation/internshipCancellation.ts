import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { CancellationGeneralDataModel } from './forms/CancellationGeneralDataModel';
import { ApprovalModel } from './forms/ApprovalModel';
import { InternshipCancellationInterceptor } from '@core/interceptors/model-interceptors/Internship/Cancellation/internship-cancellation.interceptor';
import { CancellationService } from '@core/services/internship/Cancellation/cancellation.service';


const { send, receive } = new InternshipCancellationInterceptor();

@InterceptModel({ send, receive })


export class InternshipCancellation extends BaseCrudModel<
  InternshipCancellation,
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
