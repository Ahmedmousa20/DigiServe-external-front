import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { ServiceEntityType } from './internship/service-entitytype';
import { InternshipDetailsInterceptor } from '@core/interceptors/model-interceptors/Internship/internshipDetails.Interceptor';
import { InternshipService } from '@core/services/internship/internship.service';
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
const { send, receive } = new InternshipDetailsInterceptor();

@InterceptModel({ send, receive })
export class InternshipDetails extends BaseCrudModel<InternshipDetails, InternshipService> {
  override $$__service_name__$$: string = 'InternshipService';

  declare id: number;
  declare requestNumber: string | null;
  declare fkRegionId: number | null;
  declare fkCityId: number | null;
  declare fkLocationCategoryId: number | null;
  declare fkLocationId: number | null;
  declare numberRegions: number | null;
  declare amountOfRentedArea: number | null;
  declare issueDateGregorian: Date;
  declare dueDateGregorian: string | null;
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
  declare service : Service;
  declare organizationTechnicalVocationalInternshipDocId: string | null;
  declare professionalAccreditationNumber: string | null;
  declare issueDateHijri: string | null;
  declare dueDateHijri : string | null;
  declare fKInternshipTypeId  : number | null;
  declare amountOfRentedSpace?: number | null;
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
    organizationTechnicalVocationalInternshipDocId: null,
    professionalAccreditationNumber: null,
    fKInternshipTypeId: null,
    issueDateHijri: null,
    dueDateHijri: null,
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
    nameAr: null,
    nameEn: null,
    shortName: null,
    region: null,
    city: null,
    service: null,
    location: null,
    halls: null,
    eventVenueSpace: null,
    amountOfRentedSpace: null

  });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
