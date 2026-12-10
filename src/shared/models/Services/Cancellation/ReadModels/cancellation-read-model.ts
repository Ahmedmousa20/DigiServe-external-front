import { Invoice } from '@features/payment/invoice';
import { ApplicantCancellationInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/applicant-cancellation.Interceptor';
import { InterceptModel } from 'cast-response';
import { RequestActionLog } from '../../workshops/modification/readModels/request-action-log';


@InterceptModel(new ApplicantCancellationInterceptor())
export class CancellationReadModel {
  // TransactionEntityBase
  id!: number;
  creationDate!: string;
  creationUserId!: number | null;
  lastUpdateDate!: string | null;
  lastUpdateUserId!: number | null;
  creationUser!: any | null;
  lastUpdateUser!: any | null;
  parentRequestNumber!: string | null;
  // Base cancellation
  requestNumber!: string;
  cancellationReason!: string;
  attachementUrl!: string | null;
  declare requestActionLogs: RequestActionLog[];
  requestType!: string | null;
  requestTypeAr!: string | null;
  status!: string | null;
  statusAr!: string | null;
  entityName!: string | null;
  entityNameAr!: string | null;
  fkStatusId!: number;
  fkServiceId!: number;

  city!: string | null;
  cityAr!: string | null;

  assigneeName!: string | null;
  assigneeNameAr!: string | null;

  // Popup fields returned from backend
  applicantNameAr!: string | null;
  applicantName!: string | null;

  applicantNationalId!: string | null;
  applicantBirthDate!: string | Date | null;

  applicantEmail!: string | null;
  applicantPhoneNumber!: string | null;

  applicantNationalityAr!: string | null;
  applicantNationality!: string | null;

  applicantGenderAr!: string | null;
  applicantGender!: string | null;

  applicantRegionAr!: string | null;
  applicantRegion!: string | null;

  applicantCityAr!: string | null;
  applicantCity!: string | null;

  applicantEducationLevelAr!: string | null;
  applicantEducationLevel!: string | null;
  applicationNumber!: string;

  declare invoice?: Invoice[] | null;
}
