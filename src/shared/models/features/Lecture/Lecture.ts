import { BaseCrudModel } from '@/abstracts/base-crud-model';

import { InterceptModel } from 'cast-response';
import { LectureEventDetails, LectureEventOwner, LectureEventVenue, LecturelicenseType, LectureOrderSummary, LectureServiceAttachment } from './forms';
import { LectureService } from '@/services/Lecture/lecture.service';
import { LectureInterceptor } from '@core/interceptors/model-interceptors/lecture/new/lectureInterceptor';
import { Speaker } from './forms/speaker';

const { send, receive } = new LectureInterceptor();

@InterceptModel({ send, receive })
export class Lecture extends BaseCrudModel<Lecture, LectureService> {
  override $$__service_name__$$: string = 'LectureService';

  // Root level properties only
  declare id: number;
  declare requestNumber: string;

  // Sub-models (nested objects)
  declare meetingRequestCategoryAndAddressModel: LecturelicenseType;
  declare meetingRequestDataModel: LectureEventDetails;
  declare meetingRequestOwnerDataModel: LectureEventOwner;
  declare meetingHostPlaceModel: LectureEventVenue;
  declare meetingRequestApprovalModel: LectureOrderSummary;
  declare serviceAttachmentModel: LectureServiceAttachment;
  declare meetingHostExternalSpeakerModel:Speaker;
  constructor() {
    super();
  }

  buildForm() {
    this.initializeSubModels();

    return {
      'license-type': this.meetingRequestCategoryAndAddressModel.buildForm(),
      'event-details': this.meetingRequestDataModel.buildForm(),
      'event-owner': this.meetingRequestOwnerDataModel.buildForm(),
      'event-venue': this.meetingHostPlaceModel.buildForm(),
      'speakers': this.meetingHostExternalSpeakerModel.buildForm(),
      'attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.meetingRequestApprovalModel.buildForm(),
    };
  }

  /**
   * Maps stepper form data to the nested model structure
   * @param stepData - The flat form data from stepper steps
   */
  mapStepDataToModel(stepData: Record<string, any>): void {

    this.initializeSubModels();

    const stepMappings: Record<string, keyof Lecture> = {
      'license-type': 'meetingRequestCategoryAndAddressModel',
      'event-details': 'meetingRequestDataModel',
      'event-owner': 'meetingRequestOwnerDataModel',
      'event-venue': 'meetingHostPlaceModel',
      'speakers': 'meetingHostExternalSpeakerModel',
      'attachments': 'serviceAttachmentModel',
      'order-summary': 'meetingRequestApprovalModel'
    };

    Object.entries(stepMappings).forEach(([stepKey, modelKey]) => {
      if (stepData[stepKey]) {

        // Get the target model
        const targetModel = this[modelKey] as any;

        // Map each property with proper type conversion
        Object.entries(stepData[stepKey]).forEach(([propKey, propValue]) => {
          // Handle date fields
          if (propKey.includes('Date') && propValue && typeof propValue === 'string') {
            const dateValue = new Date(propValue);
            if (!isNaN(dateValue.getTime())) {
              targetModel[propKey] = dateValue;
            } else {
              targetModel[propKey] = propValue;
            }
          }
          // Handle time fields
          else if (propKey.includes('Appointment') && propValue && typeof propValue === 'string') {
            // Time fields should be converted to Date objects for time picker compatibility
            const timeParts = propValue.split(':');
            if (timeParts.length >= 2) {
              const baseDate = new Date();
              baseDate.setFullYear(2000, 0, 1);
              const hours = parseInt(timeParts[0]) || 0;
              const minutes = parseInt(timeParts[1]) || 0;
              const seconds = timeParts[2] ? parseInt(timeParts[2].split('.')[0]) || 0 : 0;
              baseDate.setHours(hours, minutes, seconds, 0);
              targetModel[propKey] = baseDate;
            } else {
              targetModel[propKey] = propValue;
            }
          }
          // Handle other fields normally
          else {
            targetModel[propKey] = propValue;
          }
        });

      }
    });

  }

  /**
   * Creates a Lecture instance from draft data
   * @param draftData - The draft data from the API
   * @returns Lecture instance with populated data
   */
  static fromDraftData(draftData: any): Lecture {

    const lecture = new Lecture();

    if (draftData?.jsonValue) {
      try {
        const parsedData = JSON.parse(draftData.jsonValue);

        if (parsedData?.lectureModel) {

          // First, assign basic properties (id, requestNumber, etc.)
          const {
            meetingRequestCategoryAndAddressModel,
            meetingRequestDataModel,
            meetingRequestOwnerDataModel,
            meetingHostPlaceModel,
            serviceAttachmentModel,
            meetingRequestApprovalModel,
            ...basicProperties
          } = parsedData.lectureModel;

          Object.assign(lecture, basicProperties);

          // Initialize sub-models first
          lecture.initializeSubModels();

          // Then populate sub-models with draft data
          if (meetingRequestCategoryAndAddressModel) {
            Object.assign(lecture.meetingRequestCategoryAndAddressModel, meetingRequestCategoryAndAddressModel);
          }

          if (meetingRequestDataModel) {
            Object.assign(lecture.meetingRequestDataModel, meetingRequestDataModel);
          }

          if (meetingRequestOwnerDataModel) {
            Object.assign(lecture.meetingRequestOwnerDataModel, meetingRequestOwnerDataModel);
          }

          if (meetingHostPlaceModel) {
            Object.assign(lecture.meetingHostPlaceModel, meetingHostPlaceModel);
          }

          if (serviceAttachmentModel) {
            Object.assign(lecture.serviceAttachmentModel, serviceAttachmentModel);
          }

          if (meetingRequestApprovalModel) {
            Object.assign(lecture.meetingRequestApprovalModel, meetingRequestApprovalModel);
          }
        }

        // Also map stepper data if available (this might override some sub-model data)
        if (parsedData?.stepperData) {
          lecture.mapStepDataToModel(parsedData.stepperData);
        }


      } catch (error) {
      }
    } else {
    }

    return lecture;
  }

  /**
   * Debug method to check if sub-models have data
   */
  public debugSubModels(): void {


    // Check if models have actual data
    if (this.meetingRequestCategoryAndAddressModel) {

    }

    if (this.meetingRequestDataModel) {

    }
  }

  public initializeSubModels(): void {
    // Only create new instances if they don't exist, preserve existing data
    if (!this.meetingRequestCategoryAndAddressModel) {
      this.meetingRequestCategoryAndAddressModel = new LecturelicenseType();
    }
    if (!this.meetingRequestDataModel) {
      this.meetingRequestDataModel = new LectureEventDetails();
    }
    if (!this.meetingRequestOwnerDataModel) {
      this.meetingRequestOwnerDataModel = new LectureEventOwner();
    }
    if (!this.meetingHostPlaceModel) {
      this.meetingHostPlaceModel = new LectureEventVenue();
    }
    if (!this.meetingHostExternalSpeakerModel) {
      this.meetingHostExternalSpeakerModel = new Speaker();
    }
    if (!this.meetingRequestApprovalModel) {
      this.meetingRequestApprovalModel = new LectureOrderSummary();
    }
    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new LectureServiceAttachment();
    }
  }
}
