import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { Invoice } from '@features/payment/invoice';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';
import { userProfile } from '../../Login/Profile';
import { ServiceAttachment } from '../../workshop/forms';

export class SummitPreview {
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean;
  /** Poster / images / video stored for the portal calendar of this request */
  calenderDocs?: ServicesCalendarDoc[];

  invoice: Invoice | null = null;
  creationUser!: userProfile;
  description!: string;
  descriptionAr!: string;
  goals!: string;
  nameEn!: string;
  nameAr!: string;
  requestNumber!: string;
  creationDate!: string;
  otherTargetEntity!: string;
  issueDateGregorian!: any;
  issueDateHijri!: string;

  dueDateGregorian!: any;
  dueDateHijri!: string;

  statusNameAr!: string;
  statusNameEn!: string;
  licenseTypeAr!: string;
  licenseTypeEn!: string;

  cityNameAr!: string;
  cityNameEn!: string;

  locationName!: string;
  location!: string;
  ownerName!: string;
  currentLicenseNumber!: string;

  timeFrom!: any;
  timeTo!: any;
  totalDays!: number;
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
  civilDefenseDocId!: string;
  neighborhood!: string;
  street!: string;
  locationDescription!: string;
  locationLink!: string;
  unifiedNumber!: string;
  isInsideKingdom!: boolean;
  isEventOwnerGovernmentOrOther!: boolean;
  serviceAttachments!: ServiceAttachment[];
  applicationInbox: any;
  summitMediaCoverageLevels!: any;
  summitInternationalPreviousEventLocation!: any;
  summitLocalPreviousEventLocation!: any;
  classificationGroup!: any;
  economicSection!: any;
  category!: any;
  isRepeated!: boolean;
  eventLocalOccurrencesPerYear!: number;
  eventUInternationalOccurrencesPerYear!: number;
  vision!: string;
  message!: string;
  website!: string;
  shortName!: string;
  email!: string;
  authorizedPersonName!: string;
  commercialActivity!: string;
  owningEntityName!: string;
  ownerEntityName!: string;
  phoneNumber!: string;
  summitTargetEntities!: any;
  summitTargetGroups!: any;
  summitSponsors!: any;
  summitSideEvent!: any;
  localParticipantsCount!: number;
  internationalParticipantsCount!: number;
  relatedRequests: any;
  internationalAttendeesNumber!: number;
  localAttendeesNumber!: number;
  cityObject!: any;
  requestActionLogs: RequestActionLog[] = [];

  createdDate!: string;
  locationNameAr!: string;
  locationNameEn!: string;
  isLocationCategoryPermenant!: boolean;
  entityEn!: string;
  entityAr!: string;

  serviceNameEn?: string;
  serviceNameAr!: string;

  processInstanceId!: string;

  hostPlaceEn?: string;
  hostPlaceAr?: string;

  inboxIssueDate?: string;
  inboxCreationDate?: string;

  issueDate?: string;
  dueDate?: string;

  employeeNameAr?: string;
  employeeNameEn?: string;
  managerLicenceNameAr?: string;
  managerLicenceNameEn?: string;
  managerLicenceUserId?: string;
  fkStatusId?: number;
  fkCityId?: number;
  fkRegionId?: number;
  isFeesNonRefundableAfterApproval?: boolean;
  addedToElectronicPortalCalendar?: boolean;
  confirmInformationAccuracy?: boolean;
  agreeToTermsAndConditions?: boolean;
  paymentValue?: string;
  hasFees?: boolean;
  numberOfPermanentJobs?: number;
  numberOfTemporaryJobs?: number;
  region?: string;
  city?: string;
  fkServiceId?: number;
  parentApplicationNumber?: string;
  authorizationLetterAttachmentDocId?: string;
  summitPaymentMethods?: any[];
  halls!: any[];
  eventManager!: any;
  locationCategory!: any;
  applicationInboxRequest?: any;
  topicDescription?: string;
  eventVenueSpace?: any;
  numberRegions?: any;
  accompanyingConsumptiveProducts: any;
  hasSponsorsAndParticipantsExhibition: any;
  localExhibitorsCount: any;
  internationalExhibitorsCount: any;
  totalPlannedAllocatedArea: any;
  amountOfRentedSpace: any;
  hasExternalSpeakers?: boolean;
  hasRegisteredAuthoritySpeakers?: boolean;
  localMenAttendeesNumber!: string;
  localWomenAttendeesNumber!: string;
  internationalMenAttendeesNumber!: string;
  internationalWomenAttendeesNumber!: string;
  isLocalEvent?: boolean;
  hasAssociatedLecturesOrWorkshops?: boolean;
}
