import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDetails } from '../summit-shared-model/summit-shared-event-details';
import { SharedSummitEventAttendence } from '../summit-shared-model/summit-shared-event-attendence';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedSummitEventAttachment } from '../summit-shared-model/summit-shared-event-attachment';
import { SharedSummitEventSummary } from '../summit-shared-model/summit-shared-event-summary';
import { SharedSummitEventOwner } from '../summit-shared-model/summit-shared-event-owner';
import { ConferenceManagerModal } from './conference/conference-event-manger';
import { ConferenceEventPreview } from './conference/conference-event-preview';
import { ConferenceService } from '@core/services/conference/conference-service';
import { ConferenceInterceptor } from '@core/interceptors/model-interceptors/summit/conference/conference-interceptor';
import { SummitSpeakersParticipantsDataModel } from '../summit-shared-model/summit-shared-speakers-participants-data';
import { SharedSummitEventParticipation } from '../summit-shared-model/summit-shared-event-participation';
import { SharedSummitSpeakersParticipantsModel } from '../summit-shared-model/summit-shared-speakers-participants';
import { ConferenceEventParticipation } from './conference/conference-event-participation';

const { send, receive } = new ConferenceInterceptor();
@InterceptModel({ send, receive })
export class Conference extends BaseCrudModel<Conference, ConferenceService> {
  $$__service_name__$$: string = 'ConferenceService';

  declare summitClassificationAndTitle: SharedSummitEventDetails; //step 1
  declare summitAttendance: SharedSummitEventAttendence; //step 2
  declare summitDate: SharedSummitEventDates; //step 3
  declare summitOwnerAndStaff: SharedSummitEventOwner; //step 4
  declare conferenceManagerModalDataModel: ConferenceManagerModal;
  declare summitPlace: SharedSummitEventPlace; //step 5
  declare conferenceParticipantsData: ConferenceEventParticipation; //step 6
  declare summitSpeakersParticipants: SharedSummitSpeakersParticipantsModel; //step 7
  declare serviceAttachmentModel: SharedSummitEventAttachment; //step 8
  declare termsAndConditionsAgreement: SharedSummitEventSummary; //step 9
  declare summitDetails?: SharedSummitEventDetails;
  declare requestNumber?: string;
  declare id: number;
  //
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

    if (!this.conferenceManagerModalDataModel) {
      this.conferenceManagerModalDataModel = new ConferenceManagerModal();
    }

    if (!this.summitPlace) {
      this.summitPlace = new SharedSummitEventPlace();
    }
    if (!this.conferenceParticipantsData) {
      this.conferenceParticipantsData = new ConferenceEventParticipation();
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
      'event-manager-modal': this.conferenceManagerModalDataModel.buildForm(),
      'event-location': this.summitPlace.buildForm(),
      'conference-participants': this.conferenceParticipantsData.buildForm(),
      'event-attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
