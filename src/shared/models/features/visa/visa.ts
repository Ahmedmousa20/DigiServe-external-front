import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { VisaService } from '@core/services/features/visa/visa-service';
import { CertificationRequestDetails } from './forms/visa-certification-request-details';
import { VisaRequestSummary } from './forms/visa-request-summary';
import { VisaInterceptor } from '@core/interceptors/model-interceptors/visa/visa-interceptor';

const { send, receive } = new VisaInterceptor();
@InterceptModel({ send, receive })
export class Visa extends BaseCrudModel<Visa, VisaService> {
  $$__service_name__$$: string = 'VisaService';
  declare visaAttestationModel: CertificationRequestDetails;
  declare visaAttestationRequestApprovalModel: VisaRequestSummary;

  declare requestNumber?: string;
  declare id: number;
  declare fkServiceId: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.visaAttestationModel) {
      this.visaAttestationModel = new CertificationRequestDetails();
    }
    if (!this.visaAttestationRequestApprovalModel) {
      this.visaAttestationRequestApprovalModel = new VisaRequestSummary();
    }

    return {
      'visa-certification-details': this.visaAttestationModel.buildForm(),
      'visa-request-summary': this.visaAttestationRequestApprovalModel.buildForm(),
    };
  }
}
