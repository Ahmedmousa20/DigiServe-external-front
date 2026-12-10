import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { MeetingRequestApprovalReadModel } from '../gathering/gathering/meeting-request-approval-readmodel';
import { RelatedRequests } from '../workshop/workhop/related-requests';
import { ServiceAttachment } from '../workshop/forms';
import { MeetingHostPlaceReadModel } from '../gathering/gathering/meeting-hostplace-readmodel';
import { MeetingRequestOwnerDataReadModel } from '../gathering/gathering/meeting-request-owner-data-readmodel';
import { MeetingRequestDataReadModel } from '../gathering/gathering/meeting-request-data-read-model';
import { MeetingRequestCategoryAndAddressReadModel } from '../gathering/gathering/meeting-request-category-and-address-readmodel';
import { userProfile } from '../Login/Profile';
import { Invoice } from '@features/payment/invoice';
import { Speaker } from './forms/speaker';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';

export class LectureReadModel {
  declare id: number;
  declare requestNumber: string | null;
  declare applicationNumber: string | null;
  declare externalSpeakerModel: Speaker;
  declare meetingRequestCategoryAndAddressModel: MeetingRequestCategoryAndAddressReadModel;
  declare meetingRequestDataModel: MeetingRequestDataReadModel;
  declare meetingRequestOwnerDataModel: MeetingRequestOwnerDataReadModel;
  declare meetingHostPlaceModel: MeetingHostPlaceReadModel;
  declare meetingRequestApprovalModel: MeetingRequestApprovalReadModel;
  declare applicationInboxRequest: ApplicantInboxRequest;
  declare creationUser: userProfile;
  declare serviceAttachment: ServiceAttachment[];
  declare relatedRequestsModel: RelatedRequests[];
  declare requestActionLogs: RequestActionLog[];
  declare invoice: Invoice;

  constructor() {
    this.id = 0;
    this.requestNumber = null;

    this.meetingRequestCategoryAndAddressModel = new MeetingRequestCategoryAndAddressReadModel();
    this.meetingRequestDataModel = new MeetingRequestDataReadModel();
    this.meetingRequestOwnerDataModel = new MeetingRequestOwnerDataReadModel();
    this.meetingHostPlaceModel = new MeetingHostPlaceReadModel();
    this.meetingRequestApprovalModel = new MeetingRequestApprovalReadModel();

    this.applicationInboxRequest = new ApplicantInboxRequest();

    this.serviceAttachment = [];
    this.relatedRequestsModel = [];

    this.invoice = new Invoice();
  }
}
