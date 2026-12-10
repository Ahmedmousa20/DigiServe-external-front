import { Service } from '../../Master/Service/service';

export class InformativeRequest {
  // ---------------------------------------
  // Main Root Properties
  // ---------------------------------------
  declare requestNumber: string | null;
  declare fkServiceId: number;

  // ---------------------------------------
  // informativeMainData
  // ---------------------------------------
  declare informativeMainData: {
    nameAr: string;
    nameEn: string;
    descriptionAr: string;
    description: string;
    goals: string;
    productServiceType: any[];
    service: Service;
  };

  // ---------------------------------------
  // informativeAttendance
  // ---------------------------------------
  declare informativeAttendance: {
    localAttendeesNumber: number;
    internationalAttendeesNumber: number;
    groupName: string;
    paymentValue: string;
    informativePaymentMethods: any[];
    informativeTargetGroups: any[];
    otherPaymentMethod: string;
  };

  // ---------------------------------------
  // informativeDate
  // ---------------------------------------
  declare informativeDate: {
    issueDate: string;
    dueDate: string;
    timeFrom: string;
    timeTo: string;
  };

  // ---------------------------------------
  // informativeEventManager
  // ---------------------------------------
  declare informativeEventManager: {
    numberOfPermanentJobs: number;
    numberOfTemporaryJobs: number;
    fkEventManagerId: number;
  };

  // ---------------------------------------
  // informativePlace
  // ---------------------------------------
  declare informativePlace: {
    fkLocationCategoryId: number;
    fkRegionId: number;
    fkCityId: number;
    fkLocationId: number;
    numberOfDisplayAreas: number;
    eventVenueSpace: number;
    amountOfRentedSpace: number;
    workplanDocId: string;
    bokkEventLocationDocId: string;
    productOwnershipDocId: string;
    generalEventPlanDocId: string;
    region: string;
    city: string;
    neighborhood: string;
    street: string;
    locationDescription: string;
    locationLink: string;
    eventLayoutDocId: string;
    municipalLicenseDocId: string;
    halls: any[];
  };

  // ---------------------------------------
  // Metadata fields
  // ---------------------------------------
  declare id: number;
  declare creationDate: string;
  declare creationUserId: string | null;
  declare lastUpdateDate: string | null;
  declare lastUpdateUserId: string | null;
}
