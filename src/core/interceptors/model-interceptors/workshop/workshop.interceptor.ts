import { Workshop } from '@shared/models/features/workshop/workshop';
import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from '@shared/models/features/workshop/forms';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString } from '@shared/utils/date-converter.util';
import { formatDateToUtcMidnightISO } from '@core/utils/general-helper';

export class workshopInterceptor implements ModelInterceptorContract<Workshop> {
  send(model: any): any {

    const sendModel = { ...model };

    // Convert appointment times to time-only strings in meetingRequestCategoryAndAddressModel
    if (sendModel.meetingRequestCategoryAndAddressModel) {
      // Convert date fields to proper UTC midnight format
      if (sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian instanceof Date) {
        sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian = formatDateToUtcMidnightISO(sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian);
      }
      
      if (sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian instanceof Date) {
        sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian = formatDateToUtcMidnightISO(sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian);
      }
      
      // Convert time fields
      if (sendModel.meetingRequestCategoryAndAddressModel.issueAppointment instanceof Date) {
        const timeString = extractTimeString(sendModel.meetingRequestCategoryAndAddressModel.issueAppointment);
        if (timeString) {
          sendModel.meetingRequestCategoryAndAddressModel.issueAppointment = timeString;
        }
      }

      if (sendModel.meetingRequestCategoryAndAddressModel.dueAppointment instanceof Date) {
        const timeString = extractTimeString(sendModel.meetingRequestCategoryAndAddressModel.dueAppointment);
        if (timeString) {
          sendModel.meetingRequestCategoryAndAddressModel.dueAppointment = timeString;
        }
      }
    }

    // Legacy: Convert appointment times in meetingRequestDataModel (in case some old data still uses this)
    if (sendModel.meetingRequestDataModel) {
      if (sendModel.meetingRequestDataModel.issueAppointment instanceof Date) {
        const timeString = extractTimeString(sendModel.meetingRequestDataModel.issueAppointment);
        if (timeString) {
          sendModel.meetingRequestDataModel.issueAppointment = timeString;
        }
      }

      if (sendModel.meetingRequestDataModel.dueAppointment instanceof Date) {
        const timeString = extractTimeString(sendModel.meetingRequestDataModel.dueAppointment);
        if (timeString) {
          sendModel.meetingRequestDataModel.dueAppointment = timeString;
        }
      }
    }

    return sendModel;
  }

  receive(model: any): Workshop {
    console.log('workshopInterceptor.receive: Processing model:', model);

    // Check if this is draft data (has jsonValue property)
    if (model?.jsonValue) {
      console.log('workshopInterceptor.receive: Detected draft data, parsing jsonValue');
      try {
        const parsedData = JSON.parse(model.jsonValue);
        if (parsedData?.workshopModel) {
          console.log('workshopInterceptor.receive: Using workshopModel from parsed data');
          model = parsedData.workshopModel;
        }
      } catch (error) {
        console.error('workshopInterceptor.receive: Error parsing jsonValue:', error);
        return new Workshop();
      }
    }

    const workshop = new Workshop();

    // Copy root properties
    workshop.id = model.id;
    workshop.requestNumber = model.requestNumber;

    console.log('workshopInterceptor.receive: Root properties set:', { id: workshop.id, requestNumber: workshop.requestNumber });

    // Create sub-model instances
    if (model.meetingRequestCategoryAndAddressModel) {
      workshop.meetingRequestCategoryAndAddressModel = Object.assign(
        new licenseType(),
        model.meetingRequestCategoryAndAddressModel
      );
      console.log('workshopInterceptor.receive: License type model created:', workshop.meetingRequestCategoryAndAddressModel);
    }

    if (model.meetingRequestDataModel) {
      workshop.meetingRequestDataModel = Object.assign(
        new eventDetails(),
        model.meetingRequestDataModel
      );
      console.log('workshopInterceptor.receive: Event details model created:', workshop.meetingRequestDataModel);
    }

    if (model.meetingRequestOwnerDataModel) {
      workshop.meetingRequestOwnerDataModel = Object.assign(
        new EventOwner(),
        model.meetingRequestOwnerDataModel
      );
      console.log('workshopInterceptor.receive: Event owner model created:', workshop.meetingRequestOwnerDataModel);
    }

    if (model.meetingHostPlaceModel) {
      workshop.meetingHostPlaceModel = Object.assign(
        new EventVenue(),
        model.meetingHostPlaceModel
      );
      console.log('workshopInterceptor.receive: Event venue model created:', workshop.meetingHostPlaceModel);
    }

    if (model.meetingRequestApprovalModel) {
      workshop.meetingRequestApprovalModel = Object.assign(
        new OrderSummary(),
        model.meetingRequestApprovalModel
      );
      console.log('workshopInterceptor.receive: Order summary model created:', workshop.meetingRequestApprovalModel);
    }

    if (model.serviceAttachmentModel) {
      workshop.serviceAttachmentModel = Object.assign(
        new ServiceAttachment(),
        model.serviceAttachmentModel
      );
      console.log('workshopInterceptor.receive: Service attachment model created:', workshop.serviceAttachmentModel);
    }

    console.log('workshopInterceptor.receive: Final workshop model:', workshop);
    return workshop.meetingHostPlaceModel ? workshop : model;
  }
}


