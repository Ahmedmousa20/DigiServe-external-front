import { Gathering } from '@/models/features/gathering/gathering';
import {
  licenseType,
  eventDetails,
  EventOwner,
  EventVenue,
  OrderSummary,
  ServiceAttachment,
} from '@/models/features/gathering/forms';
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString } from '@shared/utils/date-converter.util';
import { formatDateToUtcMidnightISO } from '@core/utils/general-helper';

export class gatheringInterceptor implements ModelInterceptorContract<Gathering> {
  send(model: any): any {
    const sendModel = { ...model };

    // Convert date fields in meetingRequestCategoryAndAddressModel
    if (sendModel.meetingRequestCategoryAndAddressModel) {
      // Convert date fields to proper UTC midnight format
      if (sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian instanceof Date) {
        sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian =
          formatDateToUtcMidnightISO(
            sendModel.meetingRequestCategoryAndAddressModel.issueDateGregorian
          );
      }

      if (sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian instanceof Date) {
        sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian =
          formatDateToUtcMidnightISO(
            sendModel.meetingRequestCategoryAndAddressModel.dueDateGregorian
          );
      }
    }

    // Convert appointment times to time-only strings
    if (sendModel.meetingRequestCategoryAndAddressModel) {
      if (sendModel.meetingRequestCategoryAndAddressModel.issueAppointment instanceof Date) {
        const timeString = extractTimeString(
          sendModel.meetingRequestCategoryAndAddressModel.issueAppointment
        );
        if (timeString) {
          sendModel.meetingRequestCategoryAndAddressModel.issueAppointment = timeString;
        }
      }

      if (sendModel.meetingRequestCategoryAndAddressModel.dueAppointment instanceof Date) {
        const timeString = extractTimeString(
          sendModel.meetingRequestCategoryAndAddressModel.dueAppointment
        );
        if (timeString) {
          sendModel.meetingRequestCategoryAndAddressModel.dueAppointment = timeString;
        }
      }
    }

    return sendModel;
  }

  receive(model: any): Gathering {
    console.log('gatheringInterceptor.receive: Processing model:', model);

    // Check if this is draft data (has jsonValue property)
    if (model?.jsonValue) {
      console.log('gatheringInterceptor.receive: Detected draft data, parsing jsonValue');
      try {
        const parsedData = JSON.parse(model.jsonValue);
        if (parsedData?.gatheringModel) {
          console.log('gatheringInterceptor.receive: Using gatheringModel from parsed data');
          model = parsedData.gatheringModel;
        }
      } catch (error) {
        console.error('gatheringInterceptor.receive: Error parsing jsonValue:', error);
        return new Gathering();
      }
    }

    const gathering = new Gathering();

    // Copy root properties
    gathering.id = model.id;
    gathering.requestNumber = model.requestNumber;

    console.log('gatheringInterceptor.receive: Root properties set:', {
      id: gathering.id,
      requestNumber: gathering.requestNumber,
    });

    // Create sub-model instances
    if (model.meetingRequestCategoryAndAddressModel) {
      gathering.meetingRequestCategoryAndAddressModel = Object.assign(
        new licenseType(),
        model.meetingRequestCategoryAndAddressModel
      );
      console.log(
        'gatheringInterceptor.receive: License type model created:',
        gathering.meetingRequestCategoryAndAddressModel
      );
    }

    if (model.meetingRequestDataModel) {
      gathering.meetingRequestDataModel = Object.assign(
        new eventDetails(),
        model.meetingRequestDataModel
      );
      console.log(
        'gatheringInterceptor.receive: Event details model created:',
        gathering.meetingRequestDataModel
      );
    }

    if (model.meetingRequestOwnerDataModel) {
      gathering.meetingRequestOwnerDataModel = Object.assign(
        new EventOwner(),
        model.meetingRequestOwnerDataModel
      );
      console.log(
        'gatheringInterceptor.receive: Event owner model created:',
        gathering.meetingRequestOwnerDataModel
      );
    }

    if (model.meetingHostPlaceModel) {
      gathering.meetingHostPlaceModel = Object.assign(
        new EventVenue(),
        model.meetingHostPlaceModel
      );
      console.log(
        'gatheringInterceptor.receive: Event venue model created:',
        gathering.meetingHostPlaceModel
      );
    }

    if (model.meetingRequestApprovalModel) {
      gathering.meetingRequestApprovalModel = Object.assign(
        new OrderSummary(),
        model.meetingRequestApprovalModel
      );
      console.log(
        'gatheringInterceptor.receive: Order summary model created:',
        gathering.meetingRequestApprovalModel
      );
    }

    if (model.serviceAttachmentModel) {
      gathering.serviceAttachmentModel = Object.assign(
        new ServiceAttachment(),
        model.serviceAttachmentModel
      );
      console.log(
        'gatheringInterceptor.receive: Service attachment model created:',
        gathering.serviceAttachmentModel
      );
    }

    console.log('gatheringInterceptor.receive: Final gathering model:', gathering);
    return gathering.meetingHostPlaceModel ? gathering : model;
  }
}
