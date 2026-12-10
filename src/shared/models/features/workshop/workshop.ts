import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { workshopInterceptor } from '@core/interceptors/model-interceptors/workshop/workshop.interceptor';
import { WorkshopService } from '@core/services/workshop/workshop.service';
import { InterceptModel } from 'cast-response';
import {
  licenseType,
  eventDetails,
  EventOwner,
  EventVenue,
  OrderSummary,
  ServiceAttachment,
} from './forms';

const { send, receive } = new workshopInterceptor();

@InterceptModel({ send, receive })
export class Workshop extends BaseCrudModel<Workshop, WorkshopService> {
  override $$__service_name__$$: string = 'WorkshopService';

  // Root level properties only
  declare id: number;
  declare requestNumber: string;

  // Sub-models (nested objects)
  declare meetingRequestCategoryAndAddressModel: licenseType;
  declare meetingRequestDataModel: eventDetails;
  declare meetingRequestOwnerDataModel: EventOwner;
  declare meetingHostPlaceModel: EventVenue;
  declare meetingRequestApprovalModel: OrderSummary;
  declare serviceAttachmentModel: ServiceAttachment;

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
      'order-summary': this.meetingRequestApprovalModel.buildForm(),
      attachments: this.serviceAttachmentModel.buildForm(),
    };
  }

  /**
   * Maps stepper form data to the nested model structure
   * @param stepData - The flat form data from stepper steps
   */
  mapStepDataToModel(stepData: Record<string, any>): void {
    this.initializeSubModels();

    const stepMappings: Record<string, keyof Workshop> = {
      'license-type': 'meetingRequestCategoryAndAddressModel',
      'event-details': 'meetingRequestDataModel',
      'event-owner': 'meetingRequestOwnerDataModel',
      'event-venue': 'meetingHostPlaceModel',
      attachments: 'serviceAttachmentModel',
      'order-summary': 'meetingRequestApprovalModel',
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
   * Creates a Workshop instance from draft data
   * @param draftData - The draft data from the API
   * @returns Workshop instance with populated data
   */
  static fromDraftData(draftData: any): Workshop {
    const workshop = new Workshop();

    if (draftData?.jsonValue) {
      try {
        const parsedData = JSON.parse(draftData.jsonValue);

        if (parsedData?.workshopModel) {
          // First, assign basic properties (id, requestNumber, etc.)
          const {
            meetingRequestCategoryAndAddressModel,
            meetingRequestDataModel,
            meetingRequestOwnerDataModel,
            meetingHostPlaceModel,
            serviceAttachmentModel,
            meetingRequestApprovalModel,
            ...basicProperties
          } = parsedData.workshopModel;

          Object.assign(workshop, basicProperties);

          // Initialize sub-models first
          workshop.initializeSubModels();

          // Then populate sub-models with draft data
          if (meetingRequestCategoryAndAddressModel) {
            Object.assign(
              workshop.meetingRequestCategoryAndAddressModel,
              meetingRequestCategoryAndAddressModel
            );
          }

          if (meetingRequestDataModel) {
            Object.assign(workshop.meetingRequestDataModel, meetingRequestDataModel);
          }

          if (meetingRequestOwnerDataModel) {
            Object.assign(workshop.meetingRequestOwnerDataModel, meetingRequestOwnerDataModel);
          }

          if (meetingHostPlaceModel) {
            Object.assign(workshop.meetingHostPlaceModel, meetingHostPlaceModel);
          }

          if (serviceAttachmentModel) {
            Object.assign(workshop.serviceAttachmentModel, serviceAttachmentModel);
          }

          if (meetingRequestApprovalModel) {
            Object.assign(workshop.meetingRequestApprovalModel, meetingRequestApprovalModel);
          }
        }

        // Also map stepper data if available (this might override some sub-model data)
        if (parsedData?.stepperData) {
          workshop.mapStepDataToModel(parsedData.stepperData);
        }
      } catch (error) {}
    } else {
    }

    return workshop;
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
      this.meetingRequestCategoryAndAddressModel = new licenseType();
    }
    if (!this.meetingRequestDataModel) {
      this.meetingRequestDataModel = new eventDetails();
    }
    if (!this.meetingRequestOwnerDataModel) {
      this.meetingRequestOwnerDataModel = new EventOwner();
    }
    if (!this.meetingHostPlaceModel) {
      this.meetingHostPlaceModel = new EventVenue();
    }
    if (!this.meetingRequestApprovalModel) {
      this.meetingRequestApprovalModel = new OrderSummary();
    }
    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new ServiceAttachment();
    }
  }
}
