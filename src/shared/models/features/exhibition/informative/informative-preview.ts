import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { userProfile } from '../../Login/Profile';
import { InvoiceModel } from '../../../../../core/Interfaces/InvoiceModel';
import { OrderSummary, ServiceAttachment } from '../../workshop/forms';
import { EventDetails } from './forms/informativeEventDetails';
import { EventAttendance } from './forms/informativeEventAttendance';
import { EventDate } from './forms/informativeEventDate';
import { InformativeAttachments } from './forms/informativeAttachment';
import { EventLocation } from './forms/informativeEventLocation';
import { EventManagerModal } from './forms/informativeEventManagerModal';
import { EventOwnerInformative } from './forms/informativeEventOwner';
import { RelatedRequests } from '../../workshop/workhop/related-requests';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';

export class InformativePreview {
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean;
  /** Poster / images / video stored for the portal calendar of this request */
  calenderDocs?: ServicesCalendarDoc[];

  declare informativeMainData: EventDetails;
  declare informativeAttendance: EventAttendance;
  declare informativeDate: EventDate;
  declare informativeEventManager: EventOwnerInformative;
  declare informativeManagerModalDataModel: EventManagerModal;
  declare informativePlace: EventLocation;
  declare serviceAttachmentModel: InformativeAttachments;
  declare termsAndConditionsAgreement: OrderSummary;
  declare id: number;
  declare relatedRequests: RelatedRequests;
  declare applicationInbox: ApplicantInboxRequest;

  invoice: InvoiceModel | null = null;
  // --- Summary fields ---

  creationUser!: userProfile;
  description!: string;
  descriptionAr!: string;
  goals!: string;
  nameEn!: string;
  nameAr!: string;
  requestNumber!: string;
  createdDate!: string;

  issueDateGregorian!: any;
  issueDateHijri!: string;

  dueDateGregorian!: any;
  dueDateHijri!: string;
  locationCategory!: string | any;
  statusNameAr!: string;
  statusNameEn!: string;
  licenseTypeAr!: string;
  licenseTypeEn!: string;

  cityNameAr!: string;
  cityNameEn!: string;

  locationNameAr!: string;
  locationNameEn!: string;
  ownerName!: string;
  currentLicenseNumber!: string;

  // --- Event date details ---

  timeFrom!: string;
  timeTo!: string;
  totalDays!: number;

  // --- Place info ---
  regionNameAr!: string;
  regionNameEn!: string;
  siteClassification!: string;

  workplanDocId!: string;
  generalEventPlanDocId!: string;
  bokkEventLocationDocId!: string;
  productOwnershipDocId!: string;
  municipalLicenseDocId!: string;
  eventLayoutDocId!: string;
  siteOwnerApprovalDocId!: string;

  //inbox

  inboxCreationDate!: string;
  inboxIssueDate!: string;
  // nameEn!: string;
  // nameAr!: string;

  entityEn!: string;
  entityAr!: string;

  serviceNameEn!: string;
  employeeNameEn!: string;
  employeeNameAr!: string;
  managerLicenceNameEn!: string;

  managerLicenceNameAr!: string;
  serviceNameAr!: string;
  hostPlaceEn!: string;
  processInstanceId!: string;

  hostPlaceAr!: string;
  region!: string;
  city!: string;
  neighborhood!: string;
  street!: string;
  locationDescription!: string;
  locationLink!: string;
  fkStatusId!: number;

  serviceAttachments!: ServiceAttachment[];
  informativeMediaCoverageLevels!: any;
  isLocationCategoryPermenant!: boolean;
  requestActionLogs: RequestActionLog[] = [];
  localAttendeesNumber!: number;
  internationalAttendeesNumber!: number;
  fkServiceId!: number;
}
