import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedMeetingCategoryAndTitle } from '../meeting-shared-models/meeting-shared-category-and-title';
import { SharedMeetingEventDetails } from '../meeting-shared-models/meeting-shared-event-details';
import { SharedMeetingEventOwner } from '../meeting-shared-models/meeting-shared-event-owner';
import { SharedMeetingEventLocation } from '../meeting-shared-models/meeting-shared-event-location';
import { SharedMeetingOrderSummary } from '../meeting-shared-models/meeting-shared-order-summary';
import { CommercialManagerModal } from '../../exhibition/commercial/forms/commercial-event-mangerModal';
import { SharedMeetingServiceAttachment } from '../meeting-shared-models/meeting-shared-service-attachment';
import { WorkshopInterceptor } from '@core/interceptors/model-interceptors/meeting/workshop/workshop.interceptor';
import { WorkshopService } from '@core/services/features/meeting/workshop.service';


const { send, receive } = new WorkshopInterceptor();
@InterceptModel({ send, receive })
export class Workshop extends BaseCrudModel<Workshop, WorkshopService> {
  $$__service_name__$$: string = 'WorkshopService';

  declare meetingRequestCategoryAndAddressModel: SharedMeetingCategoryAndTitle;
  declare meetingRequestDataModel: SharedMeetingEventDetails;
  declare meetingRequestOwnerDataModel: SharedMeetingEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare meetingHostPlaceModel: SharedMeetingEventLocation;
  declare serviceAttachmentModel: SharedMeetingServiceAttachment;
  declare meetingRequestApprovalModel: SharedMeetingOrderSummary;
 
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.meetingRequestCategoryAndAddressModel) {
      this.meetingRequestCategoryAndAddressModel = new SharedMeetingCategoryAndTitle();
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
      'attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.meetingRequestApprovalModel.buildForm(),
    };
  }
}
