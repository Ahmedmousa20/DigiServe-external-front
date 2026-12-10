import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDetails } from '../summit-shared-model/summit-shared-event-details';
import { SharedSummitEventAttendence } from '../summit-shared-model/summit-shared-event-attendence';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { ForumManagerModal } from './forum/forum-event-mangerModal';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedSummitEventAttachment } from '../summit-shared-model/summit-shared-event-attachment';
import { ForumEventPreview } from './forum/forum-event-preview';
import { SharedSummitEventSummary } from '../summit-shared-model/summit-shared-event-summary';
import { SharedSummitEventOwner } from '../summit-shared-model/summit-shared-event-owner';
import { ForumService } from '@core/services/features/summit/forum-service';
import { ForumInterceptor } from '@core/interceptors/model-interceptors/summit/forum/forum-interceptor';
import { SharedSummitSpeakersParticipantsModel } from '../summit-shared-model/summit-shared-speakers-participants';
import { ForumEventParticipation } from './forum/forum-event-participation';

const { send, receive } = new ForumInterceptor();
@InterceptModel({ send, receive })
export class Forum extends BaseCrudModel<Forum, ForumService> {
  $$__service_name__$$: string = 'ForumService';

  declare summitClassificationAndTitle: SharedSummitEventDetails; //step 1
  declare summitAttendance: SharedSummitEventAttendence; //step 2
  declare summitDate: SharedSummitEventDates; //step 3
  declare summitOwnerAndStaff: SharedSummitEventOwner; //step 4
  declare forumManagerModalDataModel: ForumManagerModal;
  declare summitPlace: SharedSummitEventPlace; //step 5
  declare forumParticipantsData: ForumEventParticipation; //step 6
  declare summitSpeakersParticipants: SharedSummitSpeakersParticipantsModel; //step 7
  declare serviceAttachmentModel: SharedSummitEventAttachment; //step 8
  declare termsAndConditionsAgreement: SharedSummitEventSummary; //step 9
  declare summitDetails?: SharedSummitEventDetails;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.summitClassificationAndTitle) {
      this.summitClassificationAndTitle = new SharedSummitEventDetails();
    }

    if (!this.summitAttendance) {
      this.summitAttendance = new SharedSummitEventAttendence();
    }

    if (!this.summitDate) {
      this.summitDate = new SharedSummitEventDates();
    }

    if (!this.summitOwnerAndStaff) {
      this.summitOwnerAndStaff = new SharedSummitEventOwner();
    }

    if (!this.forumManagerModalDataModel) {
      this.forumManagerModalDataModel = new ForumManagerModal();
    }

    if (!this.summitPlace) {
      this.summitPlace = new SharedSummitEventPlace();
    }
    if (!this.forumParticipantsData) {
      this.forumParticipantsData = new ForumEventParticipation();
    }

      if (!this.summitSpeakersParticipants) {
         this.summitSpeakersParticipants = new SharedSummitSpeakersParticipantsModel();
       }
    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new SharedSummitEventAttachment();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new SharedSummitEventSummary();
    }

    return {
      'event-details': this.summitClassificationAndTitle.buildForm(),
      'event-attendance': this.summitAttendance.buildForm(),
      'event-date': this.summitDate.buildForm(),
      'event-owner': this.summitOwnerAndStaff.buildForm(),
      'event-manager-modal': this.forumManagerModalDataModel.buildForm(),
      'event-location': this.summitPlace.buildForm(),
      'forum-participants': this.forumParticipantsData.buildForm(),
      'informative-attachments': this.serviceAttachmentModel.buildForm(),
      'informative-summary': this.termsAndConditionsAgreement.buildForm(),
    };

  }
}
