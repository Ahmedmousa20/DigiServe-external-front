import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { lectureModificationDetailsInterceptor } from '@core/interceptors/model-interceptors/lecture/modification/lectureModificationDetailsInterceptor';
import { LectureModificationService } from '@core/services/Lecture/modification/lecture-modification.service';

import { InterceptModel } from 'cast-response';

export interface LectureModificationHallDetails {
  fkHallId: number;
  fkLectureModificationId: number;
}
const { send, receive } = new lectureModificationDetailsInterceptor();

@InterceptModel({ send, receive })
export class LectureModificationDetails extends BaseCrudModel<
  LectureModificationDetails,
  LectureModificationService
> {
  override $$__service_name__$$: string = 'LectureModificationService';

  declare id: number;
  declare fkLectureId: number;
  declare requestNumber: string | null;

  declare fkRegionId: number | null;
  declare fkCityId: number | null;
  declare fkLocationCategoryId: number | null;
  declare fkLocationId: number | null;

  declare numberRegions: number | null;
  declare amountOfRentedArea: number | null;
  declare eventVenueSpace: number | null;
  declare amountOfRentedSpace?: number | null;
  declare lectureDate: Date;
  declare lectureDateeHijri: string;
  declare issueAppointment: Date; // Time-only field (stored as Date for time picker compatibility)
  declare dueAppointment: Date | null | string; // Time-only field (stored as Date for time picker compatibility)

  declare note: string | null;
  declare editReason: string | null;
  declare externalNote: string | null;

  declare conditionsAndTermsApproval: boolean | null;
  declare financialFeesApproval: boolean | null;
  declare informationCorrectApproval: boolean | null;

  declare halls: LectureModificationHallDetails[] | null;
  declare isDateChanged: boolean | null;
  declare isPlaceChanged: boolean | null;

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  constructor() {
    super();
     Object.assign(this, {
    id: null,
    fkLectureId: null,
    requestNumber: null,
    fkRegionId: null,
    fkCityId: null,
    fkLocationCategoryId: null,
    fkLocationId: null,
    numberRegions: null,
    amountOfRentedArea: null,
    issueAppointment: null,
    dueAppointment: null,
    note: null,
    editReason: null,
    externalNote: null,
    conditionsAndTermsApproval: null,
    financialFeesApproval: null,
    informationCorrectApproval: null,
    isDateChanged: null,
    isPlaceChanged: null,
    halls: null,
    amountOfRentedSpace: null,
    lectureDate:null,
    eventVenueSpace: null

  });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
