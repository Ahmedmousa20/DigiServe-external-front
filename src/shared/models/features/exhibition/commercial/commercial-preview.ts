import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { Invoice } from "@features/payment/invoice";
import { userProfile } from "../../Login/Profile";
import { ServiceAttachment } from "../../workshop/forms";
import { RequestActionLog } from "@shared/models/Services/workshops/modification/readModels/request-action-log";

export class CommercialPreview {
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean;
  /** Poster / images / video stored for the portal calendar of this request */
  calenderDocs?: ServicesCalendarDoc[];

  invoice: Invoice | null = null;
  // --- Summary fields ---

  fkServiceId!: number;
  localAttendeesNumber!: number;
  internationalAttendeesNumber!: number;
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
  civilDefenseDocId!: string | null;
  dueDateHijri!: string;

  statusNameAr!: string;
  statusNameEn!: string;
  licenseTypeAr!: string;
  licenseTypeEn!: string;

  cityNameAr!: string;
  cityNameEn!: string;

  locationName!: string;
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

  groupName?: string | null;
  workplanDocId!: string;
  generalEventPlanDocId!: string;
  bokkEventLocationDocId!: string;
  productOwnershipDocId!: string;
  municipalLicenseDocId!: string;
  eventLayoutDocId!: string;
  siteOwnerApprovalDocId!: string;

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
  commercialMediaCoverageLevels!: any;
  commercialInternationalPreviousEventLocation!: any;
  commercialLocalPreviousEventLocation!: any;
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
  phoneNumber!: string;
  mobileNumber!: string;
  commercialTargetEntities!: any;
  commercialSponsors!: any;
  commercialSideEvent!: any;
  commercialProduct!: any;
  localParticipantsCount!: number;
  internationalParticipantsCount!: number;
  relatedRequests!: any;
  isLocalEvent!: boolean;
  requestActionLogs: RequestActionLog[] = [];
  localMenAttendeesNumber!: string;
  localWomenAttendeesNumber!: string;
  internationalMenAttendeesNumber!: string;
  internationalWomenAttendeesNumber!: string;
  hasAssociatedLecturesOrWorkshops!: boolean;
  speakersCount!: number;
  exhibitionAssociatedLecturesAndWorkshops!: string;
  isLocationCategoryPermenant!: boolean;
}
