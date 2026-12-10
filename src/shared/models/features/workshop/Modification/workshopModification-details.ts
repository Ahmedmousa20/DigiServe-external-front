import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { workshopModificationDetailsInterceptor } from '@core/interceptors/model-interceptors/workshop/Modification/workshopModificationDetailsInterceptor';
import { WorkshopModificationService } from '@core/services/workshop/Modification/workshop-modification.service';
import { InterceptModel } from 'cast-response';

export interface WorkshopModificationHallDetails {
  fkHallId: number;
  fkWorkshopModificationId: number;
}
const { send, receive } = new workshopModificationDetailsInterceptor();

@InterceptModel({ send, receive })
export class WorkShopModificationDetails extends BaseCrudModel<
  WorkShopModificationDetails,
  WorkshopModificationService
> {
  override $$__service_name__$$: string = 'WorkshopModificationService';

  declare id: number;
  declare fkWorkshopId: number;
  declare requestNumber: string | null;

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
  declare  editReason:  string | null;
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

  declare halls: WorkshopModificationHallDetails[] | null;
  declare isDateChanged: boolean | null;
  declare isPlaceChanged: boolean | null;

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  constructor() {
    super();
     Object.assign(this, {
    id: null,
    fkWorkshopId: null,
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
    editResone: null,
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
    editReason: null,
    halls: null,
    amountOfRentedSpace: null,
    eventVenueSpace: null

  });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
