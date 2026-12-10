import { BaseCrudModel } from '@core/abstracts/base-crud-model';

import { InterceptModel } from 'cast-response';

import { LectureModificationPlace } from './forms/lectureModificationPlace';
import { LectureModificationDate } from './forms/lectureModificationDate';
import { LectureModificationReason } from './forms/lectureModificationReason';
import { LectureModificationApproval } from './forms/lectureModificationApproval';
import { LectureModificationGeneralData } from './forms/lectureGeneralData';
import { LectureModificationInterceptor } from '@core/interceptors/model-interceptors/lecture/modification/LectureModificationInterceptor';
import { LectureModificationService } from '@core/services/Lecture/modification/lecture-modification.service';

const { send, receive } = new LectureModificationInterceptor();

@InterceptModel({ send, receive })


export class LectureModification extends BaseCrudModel<
  LectureModification,
  LectureModificationService
> {
  override $$__service_name__$$: string = 'LectureModificationService';

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  declare MeetingRequestModificationPlaceModel: LectureModificationPlace;
  declare MeetingRequestModificationDateModel: LectureModificationDate;
  declare MeetingRequestModificationReasonModel: LectureModificationReason;
  declare MeetingRequestApprovalModel:LectureModificationApproval;
  declare MeetingRequestModificationGeneralDataModel: LectureModificationGeneralData;


  constructor() {
    super();
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
    buildForm() {
      const Place = new LectureModificationPlace();
      const Date = new LectureModificationDate();
      const reason = new LectureModificationReason();
      const approval = new LectureModificationApproval();
      const generalDataModel = new LectureModificationGeneralData();

      return {
        requestEditDataAndPlaceModel: [Place.buildForm(), Date.buildForm(),generalDataModel.buildForm()],
        requestModificationReasonModel: reason.buildForm(),
        meetingRequestApprovalModel: approval.buildForm(),
      };
    }
}
