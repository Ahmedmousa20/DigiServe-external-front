import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDates } from '../../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '../../summit-shared-model/summit-shared-event-place';
import { ForumModificationInterceptor } from '@core/interceptors/model-interceptors/summit/forum/forum-modification-interceptor';
import { ForumModificationService } from '@core/services/features/summit/forum-modification-service';
import { ForumModifyToggle } from './forums/forum-modify-toggle';
import { ForumModifyReason } from './forums/forum-modify-reason';
import { ForumModifyTerms } from './forums/forum-modify-terms';
import { ForumModificationEventDetails } from './forum-modification-event-details';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';
const { send, receive } = new ForumModificationInterceptor();
@InterceptModel({ send, receive })
export class ForumModification extends BaseCrudModel<
  ForumModification,
  ForumModificationService
> {
  $$__service_name__$$: string = 'ForumService';
  declare summitDate: SharedSummitEventDates;
  declare summitPlace: SharedSummitEventPlace;
  declare summitModifyToggle: ForumModifyToggle;
  declare summitModifyReason: ForumModifyReason;
  declare declaration: ForumModifyTerms;
  // ملاحظات مقدم الطلب لما الطلب يرجع لاستكمال المتطلبات (بتتبعت للباك اند كـ ExternalMessage)
  declare note?: RequestExternalNote;
  declare forumDetails?: ForumModificationEventDetails;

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
      this.summitModifyToggle = new ForumModifyToggle();
    }
    if (!this.summitModifyReason) {
      this.summitModifyReason = new ForumModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new ForumModifyTerms();
    }
    return {
      'forum-modification-event-date': this.summitDate.buildForm(),
      'forum-modification-event-location': this.summitPlace.buildForm(),
      'forum-modification-event-toggle': this.summitModifyToggle.buildForm(),
      'forum-modification-event-reason': this.summitModifyReason.buildForm(),
      'forum-modification-event-summary': this.declaration.buildForm(),
    };
  }
}
