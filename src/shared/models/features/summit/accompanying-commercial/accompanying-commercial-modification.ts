import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedsummitModifyToggle } from '../summit-shared-model/summit-shared-modify-toggle';
import { AccompanyingCommercialModificationInterceptor } from '@core/interceptors/model-interceptors/summit/accompanying-commercial/accompanying-commercial-modification-interceptor';
import { AccompanyingCommercialModificationService } from '@core/services/features/summit/accompanying-commercial-modification-service';
import { AccompanyingConsumptiveModifyReason } from '../accompanying-consumptive/accompanying-consumptive-modification/forms/accompanying-consumptive-modify-reason';
import { AccompanyingConsumptiveModifyTerms } from '../accompanying-consumptive/accompanying-consumptive-modification/forms/accompanying-consumptive-modify-terms';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

const { send, receive } = new AccompanyingCommercialModificationInterceptor();
@InterceptModel({ send, receive })
export class AccompanyingCommercialModification extends BaseCrudModel<
  AccompanyingCommercialModification,
  AccompanyingCommercialModificationService
> {
  $$__service_name__$$: string = 'AccompanyingCommercialModificationService';
  declare summitDate: SharedSummitEventDates;
  declare summitPlace: SharedSummitEventPlace;
  declare summitModifyToggle: SharedsummitModifyToggle;
  declare summitModifyReason: AccompanyingConsumptiveModifyReason;
  declare declaration: AccompanyingConsumptiveModifyTerms;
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
    if (!this.summitDate) {
      this.summitDate = new SharedSummitEventDates();
    }
    if (!this.summitPlace) {
      this.summitPlace = new SharedSummitEventPlace();
    }
    if (!this.summitModifyToggle) {
      this.summitModifyToggle = new SharedsummitModifyToggle();
    }
    if (!this.summitModifyReason) {
      this.summitModifyReason = new AccompanyingConsumptiveModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new AccompanyingConsumptiveModifyTerms();
    }
    return {
      'modification-event-date': this.summitDate.buildForm(),
      'modification-event-location': this.summitPlace.buildForm(),
      'modification-event-toggle': this.summitModifyToggle.buildForm(),
      'modification-event-reason': this.summitModifyReason.buildForm(),
      'modification-event-summary': this.declaration.buildForm(),
    };
  }
}
