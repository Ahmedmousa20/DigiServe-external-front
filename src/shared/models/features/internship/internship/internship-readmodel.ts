import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { MeetingHostPlaceReadModel } from './meeting-hostplace-readmodel';
import { MeetingRequestApprovalReadModel } from './meeting-request-approval-readmodel';
import { MeetingRequestCategoryAndAddressReadModel } from './meeting-request-category-and-address-readmodel';
import { MeetingRequestDataReadModel } from './meeting-request-data-read-model';
import { MeetingRequestOwnerDataReadModel } from './meeting-request-owner-data-readmodel';
import { userProfile } from '../../Login/Profile';
import { ServiceAttachment } from '../forms/service-attachment';
import { RelatedRequests } from './related-requests';
import { Invoice } from './Invoice';
import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';

export class InternshipReadModel {
  declare id: number;
  declare requestNumber: string | null;
  declare applicationNumber: string | null;
  declare meetingRequestCategoryAndAddressModel: MeetingRequestCategoryAndAddressReadModel;
  declare internshipCategoryAndAddressModel: MeetingRequestCategoryAndAddressReadModel;
  declare meetingRequestDataModel: MeetingRequestDataReadModel;
  declare meetingRequestOwnerDataModel: MeetingRequestOwnerDataReadModel;
  declare meetingHostPlaceModel: MeetingHostPlaceReadModel;
  declare meetingRequestApprovalModel: MeetingRequestApprovalReadModel;
  declare applicationInboxRequest: ApplicantInboxRequest;
  declare creationUser: userProfile;
  declare serviceAttachments: ServiceAttachment;
  declare relatedRequestsModel: RelatedRequests[];
  declare organizationTechnicalVocationalInternshipDocId: string | null;
  declare invoice: Invoice;
  declare requestActionLogs: RequestActionLog[];
  declare statusNameAr: string | null;
  declare statusNameEn: string | null;
  declare fkStatusId: number | null;

  constructor() {
    this.id = 0;
    this.requestNumber = null;

    this.meetingRequestCategoryAndAddressModel = new MeetingRequestCategoryAndAddressReadModel();
    this.internshipCategoryAndAddressModel = new MeetingRequestCategoryAndAddressReadModel();
    this.meetingRequestDataModel = new MeetingRequestDataReadModel();
    this.meetingRequestOwnerDataModel = new MeetingRequestOwnerDataReadModel();
    this.meetingHostPlaceModel = new MeetingHostPlaceReadModel();
    this.meetingRequestApprovalModel = new MeetingRequestApprovalReadModel();

    this.applicationInboxRequest = new ApplicantInboxRequest();

    this.relatedRequestsModel = [];

    this.invoice = new Invoice();

    this.statusNameAr = null;
    this.statusNameEn = null;
    this.fkStatusId = null;
  }
}
