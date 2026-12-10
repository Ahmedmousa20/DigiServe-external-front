import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedMeetingCategoryAndTitle } from '../meeting-shared-models/meeting-shared-category-and-title';
import { SharedMeetingEventDetails } from '../meeting-shared-models/meeting-shared-event-details';
import { SharedMeetingEventOwner } from '../meeting-shared-models/meeting-shared-event-owner';
import { SharedMeetingEventLocation } from '../meeting-shared-models/meeting-shared-event-location';
import { SharedMeetingOrderSummary } from '../meeting-shared-models/meeting-shared-order-summary';
import { CommercialManagerModal } from '../../exhibition/commercial/forms/commercial-event-mangerModal';
import { SharedMeetingServiceAttachment } from '../meeting-shared-models/meeting-shared-service-attachment';
import { LectureInterceptor } from '@core/interceptors/model-interceptors/meeting/lecture/lecture.interceptor';
import { LectureService } from '@core/services/features/meeting/lecture.service';
import { LectureSpeaker } from './forms/lecture-speaker';
import { LectureCategoryAndAddress } from './forms/lecture-type-and-categorey';


const { send, receive } = new LectureInterceptor();
@InterceptModel({ send, receive })
export class Lecture extends BaseCrudModel<Lecture, LectureService> {
  $$__service_name__$$: string = 'LectureService';

  declare meetingRequestCategoryAndAddressModel: LectureCategoryAndAddress;
  declare meetingRequestDataModel: SharedMeetingEventDetails;
  declare meetingRequestOwnerDataModel: SharedMeetingEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare meetingHostPlaceModel: SharedMeetingEventLocation;
  declare serviceAttachmentModel: SharedMeetingServiceAttachment;
  declare meetingRequestApprovalModel: SharedMeetingOrderSummary;
  declare meetingHostExternalSpeakerModel: LectureSpeaker;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.meetingRequestCategoryAndAddressModel) {
      this.meetingRequestCategoryAndAddressModel = new LectureCategoryAndAddress();
    }

    if (!this.meetingRequestDataModel) {
      this.meetingRequestDataModel = new SharedMeetingEventDetails();
    }

    if (!this.meetingRequestOwnerDataModel) {
      this.meetingRequestOwnerDataModel = new SharedMeetingEventOwner();
    }

    if (!this.meetingHostPlaceModel) {
      this.meetingHostPlaceModel = new SharedMeetingEventLocation();
    }

    if (!this.meetingRequestApprovalModel) {
      this.meetingRequestApprovalModel = new SharedMeetingOrderSummary();
    }

    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new SharedMeetingServiceAttachment();
    }
    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new CommercialManagerModal();
    }

     if (!this.meetingHostExternalSpeakerModel) {
      this.meetingHostExternalSpeakerModel = new LectureSpeaker();
    }

    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new SharedMeetingServiceAttachment();
    }

    if (!this.meetingRequestApprovalModel) {
      this.meetingRequestApprovalModel = new SharedMeetingOrderSummary();
    }


    return {
      'event-details': this.meetingRequestCategoryAndAddressModel.buildForm(),
      'event-names': this.meetingRequestDataModel.buildForm(),
      'event-owner': this.meetingRequestOwnerDataModel.buildForm(),
      'event-location': this.meetingHostPlaceModel.buildForm(),
      'event-speaker': this.meetingHostExternalSpeakerModel.buildForm(),
      'attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.meetingRequestApprovalModel.buildForm(),
    };
  }
}
