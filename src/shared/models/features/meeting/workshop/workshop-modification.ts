import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDates } from '../../summit/summit-shared-model/summit-shared-event-dates';
import { SharedMeetingEventDates } from '../meeting-shared-models/meeting-shared-date';
import { SharedMeetingEventLocation } from '../meeting-shared-models/meeting-shared-event-location';
import { SharedMeetingModifyToggle } from '../meeting-shared-models/meeting-shared-modify-toggle';
import { SharedMeetingModifyReason } from '../meeting-shared-models/meeting-shared-modify-reason';
import { SharedMeetingModifyTerms } from '../meeting-shared-models/meeting-shared-modify-terms';
import { WorkshopModificationInterceptor } from '@core/interceptors/model-interceptors/meeting/workshop/workshop-modification.interceptor';
import { WorkshopModificationService } from '@core/services/features/meeting/workshop-modification.service';
import { RequestExternalNote } from '@shared/models/shared/shared-models/request-external-note';

const { send, receive } = new WorkshopModificationInterceptor();
@InterceptModel({ send, receive })
export class WorkshopModification extends BaseCrudModel<
  WorkshopModification,
  WorkshopModificationService
> {
  $$__service_name__$$: string = 'WorkshopModificationService';
  declare meetingDate: SharedMeetingEventDates;
  declare meetingHostPlaceModel: SharedMeetingEventLocation;
  declare meetingModifyToggle: SharedMeetingModifyToggle;
  declare meetingModifyReason: SharedMeetingModifyReason;
  declare declaration: SharedMeetingModifyTerms;
  // ملاحظات مقدم الطلب لما الطلب يرجع لاستكمال المتطلبات (بتتبعت للباك اند كـ ExternalMessage)
  declare note?: RequestExternalNote;

  declare requestNumber?: string;
  declare id: number;
  // declare fkServiceId: number;
  declare isModificationRequestNumber: boolean;
  declare fkParentId : number

  constructor() {
    super();
  }

  buildForm() {
    if (!this.meetingDate) {
      this.meetingDate = new SharedMeetingEventDates();
    }
    if (!this.meetingHostPlaceModel) {
      this.meetingHostPlaceModel = new SharedMeetingEventLocation();
    }
    if (!this.meetingModifyToggle ) {
      this.meetingModifyToggle = new SharedMeetingModifyToggle();
    }
    if (!this.meetingModifyReason) {
      this.meetingModifyReason = new SharedMeetingModifyReason();
    }
    if (!this.declaration) {
      this.declaration = new SharedMeetingModifyTerms();
    }
    return {
      'modification-event-date': this.meetingDate.buildForm(),
      'modification-event-location': this.meetingHostPlaceModel.buildForm(),
      'modification-event-toggle': this.meetingModifyToggle.buildForm(),
      'modification-event-reason': this.meetingModifyReason.buildForm(),
      'modification-event-summary': this.declaration.buildForm(),
    };
  }
}
