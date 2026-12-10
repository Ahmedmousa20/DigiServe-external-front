import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { workshopModificationInterceptor } from '@core/interceptors/model-interceptors/workshop/Modification/workshopModificationInterceptor';
import { WorkshopModificationService } from '@core/services/workshop/Modification/workshop-modification.service';
import { InterceptModel } from 'cast-response';
import { ModificationReason } from './forms/ModificationReason';
import { ModificationApproval } from './forms/ModificationApproval';
import { ModificationPlace } from './forms/ModificationPlace';
import { ModificationDate } from './forms/ModificationDate';
import { ModificationGeneralData } from './forms/generalData';

const { send, receive } = new workshopModificationInterceptor();

@InterceptModel({ send, receive })


export class WorkShopModification extends BaseCrudModel<
  WorkShopModification,
  WorkshopModificationService
> {
  override $$__service_name__$$: string = 'WorkshopModificationService';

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
