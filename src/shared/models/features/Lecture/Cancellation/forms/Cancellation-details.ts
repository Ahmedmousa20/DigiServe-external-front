import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CancellationDetailsInterceptor } from '@core/interceptors/model-interceptors/workshop/Cancellation/Cancellation-Details';
import { workshopDetailsInterceptor } from '@core/interceptors/model-interceptors/workshop/workshopDetails.Interceptor';
import { CancellationService } from '@core/services/workshop/Cancellation/cancellation.service';
import { WorkshopService } from '@core/services/workshop/workshop.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new CancellationDetailsInterceptor();

@InterceptModel({ send, receive })
export class CancellationDetails extends BaseCrudModel<CancellationDetails, CancellationService> {
  override $$__service_name__$$: string = 'CancellationService';

  declare id : number ;
  declare requestNumber : string ;
  declare shortName : string ;
  declare nameAr : string ;
  declare nameEn : string ;
  declare parentRequest: string ;
  declare cancellationReason : string ;
  declare attachmentUrl : string ;
  declare fKServiceId : number ;
  declare conditionsAndTermsApproval : boolean ;
  declare financialFeesApproval : boolean ;
  declare informationCorrectApproval : boolean ;




  // ✅ دول اللي هنشتغل بيهم مع الـ interceptor
  constructor() {
    super();
      Object.assign(this, {
    id: null,
    requestNumber: null,
    shortName: null,
    nameAr: null,
    nameEn: null,
    parentRequeststring: null,
    cancellationReason: null,
    attachmentUrl: null,
    fKServiceId: null,
    conditionsAndTermsApproval: null,
    financialFeesApproval: null,
    informationCorrectApproval: null,
  });
  }

  // ✅ شكل الفورم بتاع الStepper (زي ما كنت عامل)
}
