import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { CancellationDetailsInterceptor } from '@/model-interceptors/gathering/Cancellation/Cancellation-Details';
import { gatheringDetailsInterceptor } from '@/model-interceptors/gathering/gatheringDetails.Interceptor';
import { CancellationService } from '@/services/gathering/Cancellation/cancellation.service';
import { GatheringService } from '@/services/gathering/gathering.service';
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
