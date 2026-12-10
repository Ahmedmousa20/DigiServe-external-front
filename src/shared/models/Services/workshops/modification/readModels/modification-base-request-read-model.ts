import { Invoice } from '@features/payment/invoice';


export interface ModificationBaseRequestReadModel {
  // Applicant
  applicantNameAr: string;
  applicantName: string;
  applicantSSN: string;
  applicantBirthDate: string | Date;

  applicantNationalityAr: string;
  applicantNationality: string;
  applicantPhoneNumber: string;
  applicantEmail: string;

  applicantEducationLevelAr: string;
  applicantEducationLevel: string;
  applicantGenderAr: string;
  applicantGender: string;

  // Base request info
  applicationNumber: string;
  requestNumber: string; // modification request number (as returned)

  // Original workshop status
  workshopStatusNameAr?: string;
  workshopStatusName?: string;
  fkStatusId: number;
  // Original workshop creation
  creationDate: string | Date;

  // Location / city (original workshop)
  cityNameAr: string;
  cityName: string;
  locationNameAr: string;
  locationName: string;
  regionAr: string;
  region: string;

  // Service
  serviceNameAr: string;
  serviceName: string;

  // Entity type
  entityTypeNameAr: string;
  entityTypeName: string;

  // Owner & counts
  ownerName: string;
  localAttendeesNumber: number;
  internationalAttendeesNumber: number;

  //Dates

  issueDateGregorian?: string | Date;
  dueDateGregorian?: string | Date;
  issueDateHijri?: string;
  dueDateHijri?: string;
  // Financial
  invoice: Invoice[] | null;
}
