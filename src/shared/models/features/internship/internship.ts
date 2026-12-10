import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from './forms';
import { InternshipInterceptor } from '@core/interceptors/model-interceptors/Internship/internship.interceptor';
import { InternshipService } from '@core/services/internship/internship.service';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { Invoice } from './internship/Invoice';
import { RelatedRequests } from './internship/related-requests';

const { send, receive } = new InternshipInterceptor();

@InterceptModel({ send, receive })
export class Internship extends BaseCrudModel<Internship, InternshipService> {
  override $$__service_name__$$: string = 'InternshipService';

  // Root level properties only
  declare id: number;
  declare requestNumber: string;

  // Sub-models (nested objects)
  declare internshipRequestCategoryAndAddressModel: licenseType;
  declare meetingRequestDataModel: eventDetails;
  declare meetingRequestOwnerDataModel: EventOwner;
  declare meetingHostPlaceModel: EventVenue;
  declare meetingRequestApprovalModel: OrderSummary;
  declare serviceAttachmentModel: ServiceAttachment;

  // Properties for preview/read model
  declare applicationInboxRequest: ApplicantInboxRequest;
  declare invoice: Invoice;
  declare relatedRequestsModel: RelatedRequests[];

  constructor() {
    super();
  }

  buildForm() {
    this.initializeSubModels();

    return {
      'license-type': this.internshipRequestCategoryAndAddressModel.buildForm(),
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

    const stepMappings: Record<string, keyof Internship> = {
      'license-type': 'internshipRequestCategoryAndAddressModel',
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
   * Creates a Workshop instance from draft data
   * @param draftData - The draft data from the API
   * @returns Workshop instance with populated data
   */
  static fromDraftData(draftData: any): Internship {

    const internship = new Internship();

    if (draftData?.jsonValue) {
      try {
        const parsedData = JSON.parse(draftData.jsonValue);

        if (parsedData?.internshipModel) {

          // First, assign basic properties (id, requestNumber, etc.)
          const {
            meetingRequestCategoryAndAddressModel,
            meetingRequestDataModel,
            meetingRequestOwnerDataModel,
            meetingHostPlaceModel,
            serviceAttachmentModel,
            meetingRequestApprovalModel,
            ...basicProperties
          } = parsedData.internshipModel;

          Object.assign(internship, basicProperties);

          // Initialize sub-models first
          internship.initializeSubModels();

          // Then populate sub-models with draft data
          if (meetingRequestCategoryAndAddressModel) {
            Object.assign(internship.internshipRequestCategoryAndAddressModel, meetingRequestCategoryAndAddressModel);
          }

          if (meetingRequestDataModel) {
            Object.assign(internship.meetingRequestDataModel, meetingRequestDataModel);
          }

          if (meetingRequestOwnerDataModel) {
            Object.assign(internship.meetingRequestOwnerDataModel, meetingRequestOwnerDataModel);
          }

          if (meetingHostPlaceModel) {
            Object.assign(internship.meetingHostPlaceModel, meetingHostPlaceModel);
          }

          if (serviceAttachmentModel) {
            Object.assign(internship.serviceAttachmentModel, serviceAttachmentModel);
          }

          if (meetingRequestApprovalModel) {
            Object.assign(internship.meetingRequestApprovalModel, meetingRequestApprovalModel);
          }
        }

        // Also map stepper data if available (this might override some sub-model data)
        if (parsedData?.stepperData) {
          internship.mapStepDataToModel(parsedData.stepperData);
        }


      } catch (error) {
      }
    } else {
    }

    return internship;
  }

  /**
   * Debug method to check if sub-models have data
   */
  public debugSubModels(): void {


    // Check if models have actual data
    if (this.internshipRequestCategoryAndAddressModel) {

    }

    if (this.meetingRequestDataModel) {

    }
  }

  public initializeSubModels(): void {
    // Only create new instances if they don't exist, preserve existing data
    if (!this.internshipRequestCategoryAndAddressModel) {
      this.internshipRequestCategoryAndAddressModel = new licenseType();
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
