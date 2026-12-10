import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDates } from '../../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '../../summit-shared-model/summit-shared-event-place';
import { ConferenceModifyReason } from './conferences/conference-modify-reason';
import { ConferenceModifyTerms } from './conferences/conference-modify-terms';
import { ConferenceModifyToggle } from './conferences/conference-modify-toggle';
import { ConferenceModificationService } from '@core/services/conference/conference-modification-service';
import { ConferenceModificationInterceptor } from '@core/interceptors/model-interceptors/summit/conference/conference-modification-interceptor';
import { SharedSummitEventDetails } from '../../summit-shared-model/summit-shared-event-details';
import { ConferenceModificationEventDetails } from './conference-modification-event-details';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

const { send, receive } = new ConferenceModificationInterceptor();
@InterceptModel({ send, receive })
export class ConferenceModification extends BaseCrudModel<
  ConferenceModification,
  ConferenceModificationService
> {
  $$__service_name__$$: string = 'ConferenceModificationService';
  declare summitDate: SharedSummitEventDates;
  declare summitPlace: SharedSummitEventPlace;
  declare summitModifyToggle: ConferenceModifyToggle;
  declare summitModifyReason: ConferenceModifyReason;
  declare declaration: ConferenceModifyTerms;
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
      this.summitModifyToggle = new ConferenceModifyToggle();
    }
    if (!this.summitModifyReason) {
      this.summitModifyReason = new ConferenceModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new ConferenceModifyTerms();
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
