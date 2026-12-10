import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { Invoice } from "@features/payment/invoice";
import { userProfile } from "@shared/models/features/Login/Profile";
import { ServiceAttachment } from "@shared/models/features/workshop/forms";
import { Service } from "@shared/models/features/workshop/workshop-details";
import { RequestActionLog } from "@shared/models/Services/workshops/modification/readModels/request-action-log";

export class ConsumptiveModificationPreview {
  declare id: number;

  declare creationDate: string;

  invoice: Invoice | null = null;
  // --- Summary fields ---

  creationUser!: userProfile;
  description!: string;
  descriptionAr!: string;
  goals!: string;
  nameEn!: string;
  nameAr!: string;
  requestNumber!: string;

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

  // --- Event date details ---

  timeFrom!: any;
  timeTo!: any;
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

  //inbox

  // nameEn!: string;
  // nameAr!: string;
  neighborhood!: string;
  street!: string;
  locationDescription!: string;
  locationLink!: string;
  unifiedNumber!: string;
  isInsideKingdom!: boolean;
  isEventOwnerGovernmentOrOther!: boolean;
  serviceAttachments!: ServiceAttachment[];
  applicationInbox: any;
  consumptiveMediaCoverageLevels!: any;
  consumptiveInternationalPreviousEventLocation!: any;
  consumptiveLocalPreviousEventLocation!: any;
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
  consumptiveActivity!: string;
  owningEntityName!: string;
  ownerEntityName!: string;
  phoneNumber!: string;
  consumptiveTargetEntities!: any;
  consumptiveTargetGroups!: any;
  consumptiveSponsors!: any;
  consumptiveSideEvent!: any;
  consumptiveProduct!: any;
  consumptiveAttendanceType!: any;
  consumptiveDates!: any;
  consumptiveModifyToggle!: any;
  consumptivePaymentMethods!: any;
  localParticipantsCount!: number;
  internationalParticipantsCount!: number;
  relatedRequests!: any;
  internationalAttendeesNumber!: number;
  localAttendeesNumber!: number;
  attendeesNumber!: number;
  cityObject!: any;
  requestActionLogs: RequestActionLog[] = [];
  isEventHeldOnSeparateDays!: boolean;
  declare informativeId: number;
  declare serviceNameEn: string;
  declare serviceNameAr: string;
  declare fkServiceId: number;
  declare service: Service;
  declare assigneeName: string;
  declare assigneeNameAr: string;
  declare isFeesNonRefundable: string;
  declare isCorrectInfo: string;
  declare isTermsAndConditions: string;
  consumptiveDate!: any;
  consumptivePlace!: any;
  consumptive!: any;
  inbox!: any;
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean;
  calenderDocs?: ServicesCalendarDoc[];
  consumptiveModifyReason!: any;
  regionObject!: any;
  locationCategory!: any;
  eventVenueSpace!: any;
  numberRegions!: any;
  amountOfRentedSpace!: any;
  halls!: any;
  parentApplicationNumber!: string;
}
