import { CreateOrUpdateCapabilitiesHeadquarter } from '@shared/models/features/workshop/workhop/create-or-update-capabilities-headquarter';
import { SubLookup } from '@shared/models/features/workshop/workhop/sub-lookup';
import { Lookup } from '@shared/models/features/workshop/workshop-details';
import { WorkshopHallSummary } from './workshop-hall-summary';
import { Invoice } from '@features/payment/invoice';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';

export interface MeetingModificationReadModel {
  id: number;

  requestNumber: string;
  applicationNumber: string;

  regionId?: number;
  cityId?: number;
  locationCategoryId?: number;
  locationId?: number;
  lectureDate?: Date | string;
  numberRegions?: number;
  amountOfRentedArea?: number;

  nameEn: string;
  nameAr: string;
  shortName: string;

  editResone?: string; // keep
  editReason?: string; // keep

  issueAppointment?: Date | string;
  dueAppointment?: Date | string;

  creationDate: string | Date;

  issueDateGregorian?: string | Date;
  dueDateGregorian?: string | Date;
  issueDateHijri?: string;
  dueDateHijri?: string;

  isActive?: boolean;
  isDateChanged: boolean;
  isPlaceChanged: boolean;
  city?: SubLookup | null;
  region?: Lookup | null;
  locationCategory?: Lookup | null;
  location?: CreateOrUpdateCapabilitiesHeadquarter | null;

  // Inbox/extra
  employeeNameAr?: string;
  employeeName?: string;

  statusNameAr?: string;
  statusName?: string;
  statusId: number; // keep required like your old fkStatusId

  // base/original request status
  baseStatusNameAr?: string;
  baseStatusName?: string;
  baseStatusId?: number;

  serviceNameAr?: string;
  serviceName?: string;

  // Base request text fields
  baseCityNameAr?: string;
  baseCityName?: string;
  baseLocationNameAr?: string;
  baseLocationName?: string;
  baseRegionAr?: string;
  baseRegion?: string;

  // Current/modification text fields
  cityNameAr?: string;
  cityName?: string;
  locationNameAr?: string;
  locationName?: string;
  regionNameAr?: string;
  regionName?: string;

  durationDays?: number;

  // Docs
  generalEventPlanDocId?: string;
  bookingAttachmentDocId?: string;

  // Halls/areas
  numberHalls?: number;
  totalArea?: number;
  effectiveRentedArea?: number;

  halls?: WorkshopHallSummary[] | null;

  applicationInbox?: ApplicantInboxRequest | null;
  meetingRequestApprovalModel : any;

  invoice?: Invoice[] | null;
  conditionsAndTermsApproval: boolean;

  financialFeesApproval: boolean;

  informationCorrectApproval: boolean;
}
