import { InterceptModel } from 'cast-response';
import { ServiceEntityType } from '../workshop/workhop/service-entitytype';
import { LectureInterceptor } from '@core/interceptors/model-interceptors/lecture/new/lectureInterceptor';
import { LectureService } from '@core/services/Lecture/lecture.service';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
export class Service {
  declare id: number;
  declare nameAr: string | null;
  declare name: string | null;
  declare descriptionAr: string | null;
  declare description: string | null;
  declare isActive: boolean;
  declare icon: string | null;

  declare parentServiceId: number | null;
  declare parentServiceName: string | null;

  declare subServices: Service[] | null;
  declare serviceEntityTypes: ServiceEntityType[] | null;

  declare creationDate: string;
  declare creationUserId: number | null;
  declare lastUpdateDate: string | null;
  declare lastUpdateUserId: number | null;
}
export interface Lookup {
  lookupAr: string;
  lookupEn: string;
}
export interface SubLookup {
  subLookupAr: string;
  subLookupEn: string;
}
export interface Location {
  id: number;
  nameAr: string;
  nameEn: string;
  receptionArea: number;
  parkingNumber: number;
  totalArea: number;
}
const { send, receive } = new LectureInterceptor();

@InterceptModel({ send, receive })
export class LectureDetails extends BaseCrudModel<LectureDetails, LectureService> {
  override $$__service_name__$$: string = 'LectureService';

  declare id: number;
  declare requestNumber: string | null;
  declare fkRegionId: number | null;
  declare fkCityId: number | null;
  declare fkLocationCategoryId: number | null;
  declare fkLocationId: number | null;
  declare numberRegions: number | null;
  declare amountOfRentedArea: number | null;
  declare lectureDate: Date | null;
  declare issueAppointment: string | null;
  declare dueAppointment: string | null;
  declare nameAr: string | null;
  declare nameEn: string | null;
  declare shortName: string | null;
  declare eventVenueSpace: string | null;
  declare halls: any[] | null;
  declare region: Lookup;
  declare city: SubLookup;
  declare location: Location;
  declare service: Service;
  declare amountOfRentedSpace?: number | null;
  localAttendeesNumber?: number;
  internationalAttendeesNumber?: number;
  meetingRequestDataModel?: any;
  meetingHostPlaceModel?: any;
  applicationInboxRequest?: any;
  meetingRequestCategoryAndAddressModel?: any;
  meetingRequestDetails?: any;
  // id: number;
  // nameAr: string;
  // nameEn: string;
  // fkRegionId: number;
  // fkCityId: number;
  // fkLocationId: number;
  // region: Lookup;
  // city: Lookup;
  // amountOfRentedArea: number;
  // shortName: string;
  // issueAppointment: string;
  // dueAppointment: string;

  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  constructor() {
    super();
    Object.assign(this, {
      id: null,
      requestNumber: null,
      fkRegionId: null,
      fkCityId: null,
      fkLocationCategoryId: null,
      fkLocationId: null,
      numberRegions: null,
      amountOfRentedArea: null,
      lectureDate: null,
      issueAppointment: null,
      dueAppointment: null,
      nameAr: null,
      nameEn: null,
      shortName: null,
      region: null,
      city: null,
      service: null,
      location: null,
      halls: null,
      eventVenueSpace: null,
      amountOfRentedSpace: null,
    });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
