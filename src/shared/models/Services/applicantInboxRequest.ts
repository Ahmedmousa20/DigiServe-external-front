import { ApplicantInboxInterceptor } from '@core/interceptors/model-interceptors/services/applicantInboxRequest.interceptor';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';

import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';

const { send, receive } = new ApplicantInboxInterceptor();

@InterceptModel({ send, receive })
export class ApplicantInboxRequest extends BaseCrudModel<
  ApplicantInboxRequest,
  ApplicantInboxRequestService
> {
  override $$__service_name__$$: string = 'ApplicantInboxRequestService';

  declare requestNumber: string;
  declare applicationNumber: string;
  declare serviceNameAr: string;
  declare serviceNameEn: string;

  declare statusNameAr: string;
  declare statusNameEn: string;
  declare processNameAr?: string;
  declare processNameEn?: string;

  declare shortName: string;
  declare creationDate: string | null;
  declare fkStatusId: number | null;
  declare fkServiceId: number | null;
  declare processId: number | null;
  declare licenseDocId: string | null;
  declare licenseDocIdEn: string | null;
  declare entityAr: string | null;
  declare entityEn: string | null;
  declare nameAr: string | null;
  declare nameEn: string | null;
  declare issueDateGregorian: string | null;
  declare dueDateGregorian: string | null;
  declare cityAr: string | null;
  declare cityEn: string | null;
  declare hostPlaceAr: string | null;
  declare hostPlaceEn: string | null;
  declare entityTypeId: number | null;


  constructor() {
    super();
  }

  buildForm() {
    return {
      id: this.id,
      requestNumber: this.requestNumber,
      serviceNameAr: this.serviceNameAr,
      serviceNameEn: this.serviceNameEn,
      statusNameAr: this.statusNameAr,
      statusNameEn: this.statusNameEn,
      shortName: this.shortName,
      creationDate: this.creationDate,
    };
  }
}
