import { BaseCrudModel } from "@core/abstracts/base-crud-model";
import { InterceptModel } from "cast-response";
import { InformativeModifyToggle } from "./forms/informative-modify-toggle";
import { InformativeModifyReason } from "./forms/info-modify-reason";
import { InformativeModifyTerms } from "./forms/info-modify-terms";
import { InformativeEventPlace } from "../forms/informative-event-place";
import { InformativeModificationV2Service } from "@core/services/features/exhibition/informative-modificationV2";
import { InformativeDateModificationV2 } from "./forms/informative-date-modification-v2";
import { InformativeModificationV2Interceptor } from "@core/interceptors/model-interceptors/exhibition/informative-modificationV2.interceptor";
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

const { send, receive } = new InformativeModificationV2Interceptor();
@InterceptModel({ send, receive })
export class InformativeModificationV2 extends BaseCrudModel<InformativeModificationV2,  InformativeModificationV2Service> {
  $$__service_name__$$: string = 'InformativeModificationV2Service';
  declare informativeDate: InformativeDateModificationV2;
  declare informativePlace: InformativeEventPlace;
  declare informativeModifyToggle: InformativeModifyToggle;
  declare informativeModifyReason: InformativeModifyReason;
  declare declaration: InformativeModifyTerms;
  // ملاحظات مقدم الطلب لما الطلب يرجع لاستكمال المتطلبات (بتتبعت للباك اند كـ ExternalMessage)
  declare note?: RequestExternalNote;

  declare requestNumber?: string;
  declare id: number;
  declare fkServiceId: number;
  declare isModificationRequestNumber: boolean;

  constructor() {
    super();
  }

  buildForm() {


    if (!this.informativeDate) {
      this.informativeDate = new InformativeDateModificationV2();
    }
    if (!this.informativePlace) {
      this.informativePlace = new InformativeEventPlace();
    }
    if (!this.informativeModifyToggle) {
      this.informativeModifyToggle = new InformativeModifyToggle();
    }
    if (!this.informativeModifyReason) {
      this.informativeModifyReason = new InformativeModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new InformativeModifyTerms();
    }
    return {
      'informative-modification-v2-event-date': this.informativeDate.buildForm(),
      'informative-modification-v2-event-location': this.informativePlace.buildForm(),
      'informative-modification-v2-event-toggle': this.informativeModifyToggle.buildForm(),
      'informative-modification-v2-event-reason': this.informativeModifyReason.buildForm(),
      'informative-modification-v2-event-summary': this.declaration.buildForm(),
    };
  }
}
