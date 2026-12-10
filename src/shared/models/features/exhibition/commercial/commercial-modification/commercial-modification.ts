import { BaseCrudModel } from "@core/abstracts/base-crud-model";
import { CommercialModificationInterceptor } from "@core/interceptors/model-interceptors/exhibition/commercial-modification-interceptor";
import { InterceptModel } from "cast-response";
import { CommercialModificationService } from "@core/services/features/exhibition/commercial-modification-service";
import { CommercialEventDate } from "../forms/commercial-event-date";
import { CommercialEventOwner } from "../forms/commercial-event-owner";
import { CommercialEventPlace } from "../forms/commercial-event-place";
import { CommercialModifyToggle } from "./forms/commercial-modify-toggle";
import { CommercialModifyReason } from "./forms/comm-modify-reason";
import { CommercialEventSummary } from "../forms/commercial-event-summary";
import { CommercialModifyTerms } from "./forms/comm-modify-terms";
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';


const { send, receive } = new CommercialModificationInterceptor();
@InterceptModel({ send, receive })
export class CommercialModification extends BaseCrudModel<CommercialModification,  CommercialModificationService> {

  $$__service_name__$$: string = 'CommercialService';
  declare commercialDate: CommercialEventDate;
  declare commercialPlace: CommercialEventPlace;
  declare commercialModifyToggle: CommercialModifyToggle;
  declare commercialModifyReason: CommercialModifyReason;
  declare declaration: CommercialModifyTerms;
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


    if (!this.commercialDate) {
      this.commercialDate = new CommercialEventDate();
    }
    if (!this.commercialPlace) {
      this.commercialPlace = new CommercialEventPlace();
    }
    if (!this.commercialModifyToggle) {
      this.commercialModifyToggle = new CommercialModifyToggle();
    }
    if (!this.commercialModifyReason) {
      this.commercialModifyReason = new CommercialModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new CommercialModifyTerms();
    }
    return {
      'commercial-modification-event-date': this.commercialDate.buildForm(),
      'commercial-modification-event-location': this.commercialPlace.buildForm(),
      'commercial-modification-event-toggle': this.commercialModifyToggle.buildForm(),
      'commercial-modification-event-reason': this.commercialModifyReason.buildForm(),
      'commercial-modification-event-summary': this.declaration.buildForm(),
    };
  }
}
