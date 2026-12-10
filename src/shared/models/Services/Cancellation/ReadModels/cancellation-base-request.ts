import { InterceptModel } from 'cast-response';
import { CancellationLocationReadModel } from './cancellation-location-read-model';
import { ApplicantCancellationInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/applicant-cancellation.Interceptor';


@InterceptModel(new ApplicantCancellationInterceptor())
export class CancellationBaseRequest {
  // TransactionEntityBase
  id!: number;
  creationDate!: string;
  creationUserId!: number;
  lastUpdateDate!: string | null;
  lastUpdateUserId!: number | null;
  creationUser!: any | null;
  lastUpdateUser!: any | null;

  // Shared
  requestNumber!: string;

  // MeetingRequest / Workshop
  applicationNumber!: string;
  processInstanceId!: string;
  licenceNumber!: number;

  localAttendeesNumber!: number;
  internationalAttendeesNumber!: number;
  issueDateGregorian!: string;
  dueDateGregorian!: string;
  issueDateHijri!: string;
  dueDateHijri!: string;
  name!: string;
  nameAr!: string;

  issueAppointment!: string;
  dueAppointment!: string;

  ownerName!: string;

  attachmentUrl!: string | null;
  fkEventManagerId!: number;

  // ExhbitionRequest (base for Informative)
  issueDate!: string;
  dueDate!: string;

  // Informative extras

  workplanDocId!: string | null;

  declare location: CancellationLocationReadModel | null;
}
