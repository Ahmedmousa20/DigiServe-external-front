import { BaseCrudModel } from '@/abstracts/base-crud-model';
import { gatheringInterceptor } from '@core/interceptors/model-interceptors/gathering/gathering.interceptor';
import { GatheringService } from '@core/services/gathering/gathering.service';
import { InterceptModel } from 'cast-response';
import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from './forms';

const { send, receive } = new gatheringInterceptor();

@InterceptModel({ send, receive })
export class Gathering extends BaseCrudModel<Gathering, GatheringService> {
  override $$__service_name__$$: string = 'GatheringService';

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
      'attachments': this.serviceAttachmentModel.buildForm(),
    };
  }

  /**
   * Maps stepper form data to the nested model structure
   * @param stepData - The flat form data from stepper steps
   */
  mapStepDataToModel(stepData: Record<string, any>): void {
    
    this.initializeSubModels();

    const stepMappings: Record<string, keyof Gathering> = {
      'license-type': 'meetingRequestCategoryAndAddressModel',
      'event-details': 'meetingRequestDataModel',
      'event-owner': 'meetingRequestOwnerDataModel',
      'event-venue': 'meetingHostPlaceModel',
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
   * Creates a Gathering instance from draft data
   * @param draftData - The draft data from the API
   * @returns Gathering instance with populated data
   */
  static fromDraftData(draftData: any): Gathering {
    
    const gathering = new Gathering();
    
    if (draftData?.jsonValue) {
      try {
        const parsedData = JSON.parse(draftData.jsonValue);
        
        if (parsedData?.gatheringModel) {
          
          // First, assign basic properties (id, requestNumber, etc.)
          const { 
            meetingRequestCategoryAndAddressModel,
            meetingRequestDataModel,
            meetingRequestOwnerDataModel,
            meetingHostPlaceModel,
            serviceAttachmentModel,
            meetingRequestApprovalModel,
            ...basicProperties 
          } = parsedData.gatheringModel;
          
          Object.assign(gathering, basicProperties);
          
          // Initialize sub-models first
          gathering.initializeSubModels();
          
          // Then populate sub-models with draft data
          if (meetingRequestCategoryAndAddressModel) {
            Object.assign(gathering.meetingRequestCategoryAndAddressModel, meetingRequestCategoryAndAddressModel);
          }
          
          if (meetingRequestDataModel) {
            Object.assign(gathering.meetingRequestDataModel, meetingRequestDataModel);
          }
          
          if (meetingRequestOwnerDataModel) {
            Object.assign(gathering.meetingRequestOwnerDataModel, meetingRequestOwnerDataModel);
          }
          
          if (meetingHostPlaceModel) {
            Object.assign(gathering.meetingHostPlaceModel, meetingHostPlaceModel);
          }
          
          if (serviceAttachmentModel) {
            Object.assign(gathering.serviceAttachmentModel, serviceAttachmentModel);
          }
          
          if (meetingRequestApprovalModel) {
            Object.assign(gathering.meetingRequestApprovalModel, meetingRequestApprovalModel);
          }
        }
        
        // Also map stepper data if available (this might override some sub-model data)
        if (parsedData?.stepperData) {
          gathering.mapStepDataToModel(parsedData.stepperData);
        }
        
        
      } catch (error) {
      }
    } else {
    }
    
    return gathering;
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