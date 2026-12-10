import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { ConsumptiveModificationInterceptor } from '@core/interceptors/model-interceptors/exhibition/consumptive-modification-interceptor';
import { InterceptModel } from 'cast-response';
import { ConsumptiveModificationService } from '@core/services/features/exhibition/consumptive-modification-service';
import { ConsumptiveEventDate } from '../forms/consumptive-event-date';
import { ConsumptiveEventPlace } from '../forms/consumptive-event-place';
import { ConsumptiveModifyToggle } from './forms/consumptive-modify-toggle';
import { ConsumptiveModifyReason } from './forms/consumptive-modify-reason';
import { ConsumptiveEventSummary } from '../forms/consumptive-event-summary';
import { CommercialModifyTerms } from '../../commercial/commercial-modification/forms/comm-modify-terms';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

const { send, receive } = new ConsumptiveModificationInterceptor();
@InterceptModel({ send, receive })
export class ConsumptiveModification extends BaseCrudModel<
  ConsumptiveModification,
  ConsumptiveModificationService
> {
  $$__service_name__$$: string = 'ConsumptiveModificationService'; // Assuming it uses the same service for now
  declare consumptiveDate: ConsumptiveEventDate;
  declare consumptivePlace: ConsumptiveEventPlace;
  declare consumptiveModifyToggle: ConsumptiveModifyToggle;
  declare consumptiveModifyReason: ConsumptiveModifyReason;
  declare declaration: CommercialModifyTerms; // Using ConsumptiveEventSummary as equivalent to CommercialModifyTerms if appropriate, checking logic... Commercial uses CommercialModifyTerms (declaration). Consumptive uses ConsumptiveEventSummary (termsAndConditionsAgreement).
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
    if (!this.consumptiveDate) {
      this.consumptiveDate = new ConsumptiveEventDate();
    }
    if (!this.consumptivePlace) {
      this.consumptivePlace = new ConsumptiveEventPlace();
    }
    if (!this.consumptiveModifyToggle) {
      this.consumptiveModifyToggle = new ConsumptiveModifyToggle();
    }
    if (!this.consumptiveModifyReason) {
      this.consumptiveModifyReason = new ConsumptiveModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new CommercialModifyTerms();
    }
    return {
      'consumptive-modification-event-date': this.consumptiveDate.buildForm(),
      'consumptive-modification-event-location': this.consumptivePlace.buildForm(),
      'consumptive-modification-event-toggle': this.consumptiveModifyToggle.buildForm(),
      'consumptive-modification-event-reason': this.consumptiveModifyReason.buildForm(),
      'consumptive-modification-event-summary': this.declaration.buildForm(),
    };
  }
}
