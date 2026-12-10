
import { ModelInterceptorContract } from 'cast-response';
import { extractTimeString } from '@shared/utils/date-converter.util';
import { LecturelicenseType } from '@shared/models/features/Lecture/forms/lecture-license-type';
import { LectureEventDetails } from '@shared/models/features/Lecture/forms/lecture-event-details';
import { LectureEventOwner } from '@shared/models/features/Lecture/forms/lecture-event-owner';
import { LectureOrderSummary } from '@shared/models/features/Lecture/forms/lecture-order-summary';
import { LectureEventVenue } from '@shared/models/features/Lecture/forms/lecture-event-venue';
import { LectureServiceAttachment } from '@shared/models/features/Lecture/forms/lecture-service-attachment';
import { Lecture } from '@shared/models/features/Lecture/Lecture';

export class LectureInterceptor implements ModelInterceptorContract<Lecture> {
  send(model: any): any {

    const sendModel = { ...model };

    // Convert appointment times to time-only strings
    if (sendModel.meetingRequestCategoryAndAddressModel) {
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

    return sendModel;
  }

  receive(model: any): Lecture {
    debugger
    console.log('lectureInterceptor.receive: Processing model:', model);

    // Check if this is draft data (has jsonValue property)
    if (model?.jsonValue) {
      console.log('lectureInterceptor.receive: Detected draft data, parsing jsonValue');
      try {
        const parsedData = JSON.parse(model.jsonValue);
        if (parsedData?.workshopModel) {
          console.log('lectureInterceptor.receive: Using workshopModel from parsed data');
          model = parsedData.workshopModel;
        }
      } catch (error) {
        console.error('lectureInterceptor.receive: Error parsing jsonValue:', error);
        return new Lecture();
      }
    }

    const lecture = new Lecture();

    // Copy root properties
    lecture.id = model.id;
    lecture.requestNumber = model.requestNumber;

    console.log('lectureInterceptor.receive: Root properties set:', { id: lecture.id, requestNumber: lecture.requestNumber });

    // Create sub-model instances
    if (model.meetingRequestCategoryAndAddressModel) {
      lecture.meetingRequestCategoryAndAddressModel = Object.assign(
        new LecturelicenseType(),
        model.meetingRequestCategoryAndAddressModel
      );
      console.log('lectureInterceptor.receive: License type model created:', lecture.meetingRequestCategoryAndAddressModel);
    }

    if (model.meetingRequestDataModel) {
      lecture.meetingRequestDataModel = Object.assign(
        new LectureEventDetails(),
        model.meetingRequestDataModel
      );
      console.log('lectureInterceptor.receive: Event details model created:', lecture.meetingRequestDataModel);
    }

    if (model.meetingRequestOwnerDataModel) {
      lecture.meetingRequestOwnerDataModel = Object.assign(
        new LectureEventOwner(),
        model.meetingRequestOwnerDataModel
      );
      console.log('lectureInterceptor.receive: Event owner model created:', lecture.meetingRequestOwnerDataModel);
    }

    if (model.meetingHostPlaceModel) {
      lecture.meetingHostPlaceModel = Object.assign(
        new LectureEventVenue(),
        model.meetingHostPlaceModel
      );
      console.log('lectureInterceptor.receive: Event venue model created:', lecture.meetingHostPlaceModel);
    }

    if (model.meetingRequestApprovalModel) {
      lecture.meetingRequestApprovalModel = Object.assign(
        new LectureOrderSummary(),
        model.meetingRequestApprovalModel
      );
      console.log('lectureInterceptor.receive: Order summary model created:', lecture.meetingRequestApprovalModel);
    }

    if (model.serviceAttachmentModel) {
      lecture.serviceAttachmentModel = Object.assign(
        new LectureServiceAttachment(),
        model.serviceAttachmentModel
      );
      console.log('lectureInterceptor.receive: Service attachment model created:', lecture.serviceAttachmentModel);
    }

    console.log('lectureInterceptor.receive: Final lecture model:', lecture);
    return lecture.meetingHostPlaceModel ? lecture : model;
  }
}


