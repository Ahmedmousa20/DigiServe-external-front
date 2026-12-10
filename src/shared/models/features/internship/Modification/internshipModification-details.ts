import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InternshipModificationDetailsInterceptor } from '@core/interceptors/model-interceptors/Internship/Modification/internshipModificationDetailsInterceptor';
import { InternshipModificationService } from '@core/services/internship/Modification/internship-modification.service';
import { InterceptModel } from 'cast-response';
import { ModificationGeneralData } from './forms/generalData';
import { ModificationDate } from './forms/ModificationDate';
import { ModificationPlace } from './forms/ModificationPlace';

export interface InternshipModificationHallDetails {
  fkHallId: number;
  fkInternshipModificationId: number;
}
const { send, receive } = new InternshipModificationDetailsInterceptor();

@InterceptModel({ send, receive })
export class InternshipModificationDetails extends BaseCrudModel<
  InternshipModificationDetails,
  InternshipModificationService
> {
  override $$__service_name__$$: string = 'InternshipModificationService';

  declare id: number;
  declare fkInternshipId: number;
  declare fkParentId: number;
  declare requestNumber: string | null;
  declare meetingRequestModificationGeneralDataModel: ModificationGeneralData;
  declare meetingRequestModificationPlaceModel: ModificationPlace;
  declare MeetingRequestModificationPlaceModel: ModificationPlace;
  declare meetingRequestModificationDateModel: ModificationDate;
  declare MeetingRequestModificationDateModel: ModificationDate;

  declare fkRegionId: number | null;
  declare fkCityId: number | null;
  declare fkLocationCategoryId: number | null;
  declare fkLocationId: number | null;

  declare numberRegions: number | null;
  declare amountOfRentedArea: number | null;
  declare eventVenueSpace: number | null;
  declare amountOfRentedSpace?: number | null;


  declare issueDateGregorian: string | null;
  declare dueDateGregorian: string | null;

  declare issueAppointment: string | null;
  declare dueAppointment: string | null;

  declare note: string | null;
  declare editReason: string | null;
  declare externalNote: string | null;
  declare cityName: string | null;
  declare regionName: string | null;
  declare street: string | null;
  declare neighborhood: string | null;
  declare locationDescription: string | null;
  declare locationLink: string | null;

  declare conditionsAndTermsApproval: boolean | null;
  declare financialFeesApproval: boolean | null;
  declare informationCorrectApproval: boolean | null;

  declare halls: InternshipModificationHallDetails[] | null;
  declare isDateChanged: boolean | null;
  declare isPlaceChanged: boolean | null;

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  constructor() {
    super();
    Object.assign(this, {
      id: null,
      fkInternshipId: null,
      requestNumber: null,
      fkRegionId: null,
      fkCityId: null,
      fkLocationCategoryId: null,
      fkLocationId: null,
      numberRegions: null,
      amountOfRentedArea: null,
      issueDateGregorian: null,
      dueDateGregorian: null,
      issueAppointment: null,
      dueAppointment: null,
      note: null,
      editReason: null,
      externalNote: null,
      cityName: null,
      regionName: null,
      street: null,
      neighborhood: null,
      locationDescription: null,
      locationLink: null,
      conditionsAndTermsApproval: null,
      financialFeesApproval: null,
      informationCorrectApproval: null,
      isDateChanged: null,
      isPlaceChanged: null,
      halls: null,
      amountOfRentedSpace: null,
      eventVenueSpace: null,
      meetingRequestModificationPlaceModel: null,
      MeetingRequestModificationPlaceModel: null,
      meetingRequestModificationDateModel: null,
      MeetingRequestModificationDateModel: null
    });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
