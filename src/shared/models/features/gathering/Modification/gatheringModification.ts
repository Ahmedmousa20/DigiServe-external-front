import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { gatheringModificationInterceptor } from '@core/interceptors/model-interceptors/gathering/Modification/gatheringModificationInterceptor';
import { GatheringModificationService } from '@core/services/gathering/Modification/gathering-modification.service';
import { InterceptModel } from 'cast-response';
import { ModificationReason } from './forms/ModificationReason';
import { ModificationApproval } from './forms/ModificationApproval';
import { ModificationPlace } from './forms/ModificationPlace';
import { ModificationDate } from './forms/ModificationDate';
import { ModificationGeneralData } from './forms/generalData';

const { send, receive } = new gatheringModificationInterceptor();

@InterceptModel({ send, receive })


export class GatheringModification extends BaseCrudModel<
  GatheringModification,
  GatheringModificationService
> {
  override $$__service_name__$$: string = 'GatheringModificationService';

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  declare MeetingRequestModificationPlaceModel: ModificationPlace;
  declare MeetingRequestModificationDateModel: ModificationDate;
  declare MeetingRequestModificationReasonModel: ModificationReason;
  declare MeetingRequestApprovalModel: ModificationApproval;
  declare MeetingRequestModificationGeneralDataModel: ModificationGeneralData;


  constructor() {
    super();
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
    buildForm() {
      const Place = new ModificationPlace();
      const Date = new ModificationDate();
      const reason = new ModificationReason();
      const approval = new ModificationApproval();
      const generalDataModel = new ModificationGeneralData();

      return {
        requestEditDataAndPlaceModel: [Place.buildForm(), Date.buildForm(),generalDataModel.buildForm()],
        requestModificationReasonModel: reason.buildForm(),
        meetingRequestApprovalModel: approval.buildForm(),
      };
    }
}
