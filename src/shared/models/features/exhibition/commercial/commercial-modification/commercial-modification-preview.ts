import { ServicesCalendarDoc } from '@shared/models/Services/services-calendar';
import { Invoice } from "@features/payment/invoice";
import { userProfile } from "@shared/models/features/Login/Profile";
import { Service } from "@shared/models/features/workshop/workshop-details";

export class CommercialModificationPreview {
  declare id: number;
  declare informativeId: number;
  declare nameAr: string;
  declare nameEn: string;
  declare shortName: string;
  declare serviceNameEn: string;
  declare serviceNameAr: string;
  declare statusNameEn: string;
  declare statusNameAr: string;
  declare requestNumber: string;
  declare fkServiceId: number;
  declare service: Service;
  declare creationUser: userProfile;
  declare durationDays: number;
  declare assigneeName: string;
  declare assigneeNameAr: string;
  declare invoice: Invoice | null;
  declare creationDate: string;
  declare isFeesNonRefundable: string;
  declare isCorrectInfo: string;
  declare isTermsAndConditions: string;

  commercialDate!: any;
  commercialPlace!: any;
  commercialModifyToggle!: any;
  commercial!: any;
  inbox!: any;
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean;
  calenderDocs?: ServicesCalendarDoc[];
  commercialModifyReason!: any;
  requestActionLogs!: any;
  regionObject!: any;
  cityObject!: any;
  locationCategory!: any;
  eventVenueSpace!: any;
  numberRegions!: any;
  amountOfRentedSpace!: any;
  locationDescription!: any;
  halls!: any;
  bokkEventLocationDocId!: string;
  workplanDocId!: string;
  municipalLicenseDocId!: string;
  siteOwnerApprovalDocId!: string;
  eventLayoutDocId!: string;
  isLocationCategoryPermenant !: any;
}
