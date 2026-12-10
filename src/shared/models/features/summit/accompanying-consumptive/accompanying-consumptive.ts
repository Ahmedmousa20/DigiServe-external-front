import { CommercialInterceptor } from './../../../../../core/interceptors/model-interceptors/exhibition/commercial-interceptor'; // Check if ConsumptiveInterceptor exists
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
// import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service'; // If needed
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventDetails } from '../summit-shared-model/summit-shared-event-details';
import { SharedSummitEventAttendence } from '../summit-shared-model/summit-shared-event-attendence';
import { SharedSummitEventOwner } from '../summit-shared-model/summit-shared-event-owner';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedSummitEventAttachment } from '../summit-shared-model/summit-shared-event-attachment';
// import { ConsumptiveManagerModal } from '../../exhibition/consumptive/forms/consumptive-event-mangerModal'; // Check if exists
import { CommercialManagerModal } from '../../exhibition/commercial/forms/commercial-event-mangerModal'; // Fallback if no specific consumptive modal
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
import { SharedSummitEventParticipation } from '../summit-shared-model/summit-shared-event-participation';
import { SummitSpeakersParticipantsDataModel } from '../summit-shared-model/summit-shared-speakers-participants-data';
import { SharedSummitSpeakersParticipantsModel } from '../summit-shared-model/summit-shared-speakers-participants';
import { AccompanyingConsumptiveInterceptor } from '@core/interceptors/model-interceptors/summit/accompanying-consumptive/accompanying-consumptive.interceptor';
import { AccompanyingConsumptiveAttendence } from './forms/accompanying-consumptive-attendance';
import { AccompanyingConsumptiveParticipation } from './forms/accompanying-consumptive-participation';
import { AccompanyingConsumptiveTypeAddress } from './forms/accompanying-consumptive-type-address';
import { AccompanyingConsumptiveSummary } from './forms/accompany-consumptive-summary';

const { send, receive } = new AccompanyingConsumptiveInterceptor(); // Check if ConsumptiveInterceptor exists and use it if so
@InterceptModel({ send, receive }) // Verify interceptor
export class AccompanyingConsumptive extends BaseCrudModel<
  AccompanyingConsumptive,
  AccompanyingConsumptiveService
> {
  $$__service_name__$$: string = 'AccompanyingConsumptiveService';

  declare summitClassificationAndTitle: AccompanyingConsumptiveTypeAddress;
  declare summitAttendance: AccompanyingConsumptiveAttendence;
  declare summitDate: SharedSummitEventDates;
  declare summitOwnerAndStaff: SharedSummitEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare summitPlace: SharedSummitEventPlace;
  declare accompanyingConsumptiveParticipantsData: AccompanyingConsumptiveParticipation;
  declare serviceAttachmentModel: SharedSummitEventAttachment;
  declare summitSpeakersParticipants: SharedSummitSpeakersParticipantsModel;
  declare termsAndConditionsAgreement: AccompanyingConsumptiveSummary;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.summitClassificationAndTitle) {
      this.summitClassificationAndTitle = new AccompanyingConsumptiveTypeAddress();
    }

    if (!this.summitAttendance) {
      this.summitAttendance = new AccompanyingConsumptiveAttendence();
    }

    if (!this.summitDate) {
      this.summitDate = new SharedSummitEventDates();
    }

    if (!this.summitOwnerAndStaff) {
      this.summitOwnerAndStaff = new SharedSummitEventOwner();
    }

    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new CommercialManagerModal(); // Update if needed
    }

    if (!this.summitPlace) {
      this.summitPlace = new SharedSummitEventPlace();
    }
    if (!this.accompanyingConsumptiveParticipantsData) {
      this.accompanyingConsumptiveParticipantsData = new AccompanyingConsumptiveParticipation();
    }

    if (!this.summitSpeakersParticipants) {
      this.summitSpeakersParticipants = new SharedSummitSpeakersParticipantsModel();
    }
    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new SharedSummitEventAttachment();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new AccompanyingConsumptiveSummary();
    }

    return {
      'event-details': this.summitClassificationAndTitle.buildForm(),
      'event-attendance': this.summitAttendance.buildForm(),
      'event-date': this.summitDate.buildForm(),
      'event-owner': this.summitOwnerAndStaff.buildForm(),
      'event-manager-modal': this.informativeManagerModalDataModel.buildForm(),
      'event-location': this.summitPlace.buildForm(),
      'event-participantion': this.accompanyingConsumptiveParticipantsData.buildForm(), // Key might need to match HTML/Ts usage
      'event-speakers': this.summitSpeakersParticipants.buildForm(), // Key might need to match HTML/Ts usage
      'attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
