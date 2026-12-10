import { CreateOrUpdateCapabilitiesHeadquarter } from "@shared/models/features/internship/internship/create-or-update-capabilities-headquarter";
import { SubLookup } from "@shared/models/features/internship/internship/sub-lookup";
import { Lookup } from "@shared/models/features/internship/internship-details";
import { InternshipHallSummary } from "./internshipHallSummary";
import { Invoice } from '@features/payment/invoice';
import { ApplicantInboxRequest } from "@shared/models/Services/applicantInboxRequest";
import { RequestActionLog } from "@shared/models/Services/workshops/modification/readModels/request-action-log";
import { MeetingRequestApprovalReadModel } from "@shared/models/features/gathering/gathering/meeting-request-approval-readmodel";



export interface InternshipModificationReadModel {
  id: number;

  requestNumber: string; // modification request number
  applicationNumber: string;
  creationDate: string | Date;
  fkRegionId?: number;
  fkCityId?: number;
  fkLocationCategoryId?: number;
  fkLocationId?: number;
  
  fkInternshipTypeId: number;
  professionalAccreditationNumber: number;
  organizationTechnicalVocationalInternshipDocId: string;
  requestActionLogs: RequestActionLog[];
  numberRegions?: number;
  amountOfRentedArea?: number;

  nameEn: string;
  nameAr: string;
  shortName: string;

  editResone?: string;
  editReason?: string;

  issueAppointment?: string;
  dueAppointment?: string;

  modCreationDate: string | Date;

  issueDateGregorian?: string | Date;
  dueDateGregorian?: string | Date;
  issueDateHijri?: string;
  dueDateHijri?: string;
  isDateChanged : boolean; 
  isPlaceChanged : boolean; 
  isActive?: boolean;

  meetingRequestApprovalModel?: MeetingRequestApprovalReadModel;
  city?: SubLookup | null;
  region?: Lookup | null;
  locationCategory?: Lookup | null;
  location?: CreateOrUpdateCapabilitiesHeadquarter | null;

  // Inbox/extra
  employeeNameAr?: string;
  employeeName?: string;

  fkStatusId: number;

  statusNameAr?: string;
  statusName?: string;

  modServiceNameAr?: string;
  modServiceName?: string;

  // Original internship text fields (if backend sends them)
  internshipCityNameAr?: string;
  internshipCityName?: string;
  internshipLocationNameAr?: string;
  internshipLocationName?: string;
  internshipRegionAr?: string;
  internshipRegion?: string;

  // Modification text fields (if backend sends them)
  modCityNameAr?: string;
  modCityName?: string;
  modLocationNameAr?: string;
  modLocationName?: string;
  modRegionAr?: string;
  modRegion?: string;

  durationDays?: number;

  // Docs
  generalEventPlanDocId?: string;
  bookingAttachmentDocId?: string;

  // Halls/areas
  numberHalls?: number;
  totalArea?: number;
  effectiveRentedArea?: number;

  halls?: InternshipHallSummary[] | null;


  applicationInbox?: ApplicantInboxRequest | null;

  // ✅ invoice in response is array
  invoice?: Invoice[] | null;
}
