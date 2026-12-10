import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from '@shared/models/features/internship/forms';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString } from '@shared/utils/date-converter.util';
import { Internship } from '@shared/models/features/internship/internship';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { Invoice } from '@shared/models/features/internship/internship/Invoice';
import { RelatedRequests } from '@shared/models/features/internship/internship/related-requests';

export class InternshipInterceptor implements ModelInterceptorContract<Internship> {
  send(model: Internship): any {
    const sendModel: any = {
      ...model,
      meetingRequestDataModel: {
        ...model.meetingRequestDataModel
      }
    };

    // Convert appointment times to time-only strings
    if (sendModel.internshipRequestCategoryAndAddressModel?.issueAppointment) {
      let dateVal = sendModel.internshipRequestCategoryAndAddressModel.issueAppointment;
      if (typeof dateVal === 'string') {
        const parsed = new Date(dateVal);
        if (!isNaN(parsed.getTime())) {
          dateVal = parsed;
        }
      }
      if (dateVal instanceof Date) {
        sendModel.internshipRequestCategoryAndAddressModel.issueAppointment = extractTimeString(dateVal);
      }
    }


  if (sendModel.internshipRequestCategoryAndAddressModel?.dueAppointment) {
    let dateVal = sendModel.internshipRequestCategoryAndAddressModel.dueAppointment;
    if (typeof dateVal === 'string') {
      const parsed = new Date(dateVal);
      if (!isNaN(parsed.getTime())) {
        dateVal = parsed;
        sendModel.internshipRequestCategoryAndAddressModel.dueAppointment = dateVal;
      }
    }
    if (dateVal instanceof Date) {
      sendModel.internshipRequestCategoryAndAddressModel.dueAppointment = extractTimeString(dateVal);
      sendModel.internshipRequestCategoryAndAddressModel.dueAppointment = extractTimeString(dateVal);
        }
      }
    // if (sendModel.meetingRequestOwnerDataModel && sendModel.meetingRequestOwnerDataModel.isGovernmentAgency === false) {
    //   sendModel.meetingRequestOwnerDataModel.insideTheKingdom = false;
    // }
      return sendModel;
    }


  receive(model: any): Internship {

    // Check if this is draft data (has jsonValue property)
    if (model?.jsonValue) {
      try {
        const parsedData = JSON.parse(model.jsonValue);
        if (parsedData?.internshipModel) {
          model = parsedData.internshipModel;
        }
      } catch (error) {
        return new Internship();
      }
    }

    const internship = new Internship();

    // Copy root properties
    internship.id = model.id;
    internship.requestNumber = model.requestNumber;

    // Create sub-model instances
    if (model.meetingRequestCategoryAndAddressModel || model.internshipRequestCategoryAndAddressModel) {
      internship.internshipRequestCategoryAndAddressModel = Object.assign(
        new licenseType(),
        model.meetingRequestCategoryAndAddressModel || model.internshipRequestCategoryAndAddressModel
      );
    }

    if (model.meetingRequestDataModel) {
      internship.meetingRequestDataModel = Object.assign(
        new eventDetails(),
        model.meetingRequestDataModel
      );
    }

    if (model.meetingRequestOwnerDataModel) {
      internship.meetingRequestOwnerDataModel = Object.assign(
        new EventOwner(),
        model.meetingRequestOwnerDataModel
      );
    }

    if (model.meetingHostPlaceModel) {
      internship.meetingHostPlaceModel = Object.assign(
        new EventVenue(),
        model.meetingHostPlaceModel
      );
    }

    if (model.meetingRequestApprovalModel) {
      internship.meetingRequestApprovalModel = Object.assign(
        new OrderSummary(),
        model.meetingRequestApprovalModel
      );
    }

    if (model.serviceAttachmentModel) {
      internship.serviceAttachmentModel = Object.assign(
        new ServiceAttachment(),
        model.serviceAttachmentModel
      );
    }

    // Map properties for preview
    if (model.applicationInboxRequest) {
      internship.applicationInboxRequest = Object.assign(
        new ApplicantInboxRequest(),
        model.applicationInboxRequest
      );
    }

    if (model.invoice) {
      internship.invoice = Object.assign(new Invoice(), model.invoice);
    }

    if (model.relatedRequestsModel) {
      internship.relatedRequestsModel = model.relatedRequestsModel.map((item: any) => Object.assign(new RelatedRequests(), item));
    }
    if (internship.meetingRequestOwnerDataModel && internship.meetingRequestOwnerDataModel.isGovernmentAgency === false) {
      internship.meetingRequestOwnerDataModel.insideTheKingdom = false;
    }
    return internship.meetingHostPlaceModel ? internship : model;
  }
}


