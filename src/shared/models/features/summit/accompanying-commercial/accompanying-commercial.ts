import { CommercialInterceptor } from './../../../../../core/interceptors/model-interceptors/exhibition/commercial-interceptor';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventDetails } from '../summit-shared-model/summit-shared-event-details';
import { SharedSummitEventAttendence } from '../summit-shared-model/summit-shared-event-attendence';
import { SharedSummitEventOwner } from '../summit-shared-model/summit-shared-event-owner';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedSummitEventAttachment } from '../summit-shared-model/summit-shared-event-attachment';
import { SharedSummitEventSummary } from '../summit-shared-model/summit-shared-event-summary';
import { CommercialManagerModal } from '../../exhibition/commercial/forms/commercial-event-mangerModal';
import { AccompanyingCommercialService } from '@core/services/features/summit/accompanying-commercial.service';
import { SharedSummitEventParticipation } from '../summit-shared-model/summit-shared-event-participation';
import { SummitSpeakersParticipantsDataModel } from '../summit-shared-model/summit-shared-speakers-participants-data';
import { SharedSummitSpeakersParticipantsModel } from '../summit-shared-model/summit-shared-speakers-participants';
import { AccompanyingCommercialParticipation } from './forms/accompanying-commercial-participation';
import { AccompanyingCommercialInterceptor } from '@core/interceptors/model-interceptors/summit/accompanying-commercial/accompanying-commercial-interceptor';
import { AccompanyingCommercialAttendence } from './forms/accompanying-commercial-attendence';

const { send, receive } = new AccompanyingCommercialInterceptor();
@InterceptModel({ send, receive })
export class AccompanyingCommercial extends BaseCrudModel<
  AccompanyingCommercial,
  AccompanyingCommercialService
> {
  $$__service_name__$$: string = 'AccompanyingCommercialService';

  declare summitClassificationAndTitle: SharedSummitEventDetails;
  declare summitAttendance: AccompanyingCommercialAttendence;
  declare summitDate: SharedSummitEventDates;
  declare summitOwnerAndStaff: SharedSummitEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare summitPlace: SharedSummitEventPlace;
  declare accompanyingCommercialParticipantsData: AccompanyingCommercialParticipation;
  declare serviceAttachmentModel: SharedSummitEventAttachment;
  declare summitSpeakersParticipants: SharedSummitSpeakersParticipantsModel;
  declare termsAndConditionsAgreement: SharedSummitEventSummary;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.summitClassificationAndTitle) {
      this.summitClassificationAndTitle = new SharedSummitEventDetails();
    }

    if (!this.summitAttendance) {
      this.summitAttendance = new AccompanyingCommercialAttendence();
    }

    if (!this.summitDate) {
      this.summitDate = new SharedSummitEventDates();
    }

    if (!this.summitOwnerAndStaff) {
      this.summitOwnerAndStaff = new SharedSummitEventOwner();
    }

    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new CommercialManagerModal();
    }

    if (!this.summitPlace) {
      this.summitPlace = new SharedSummitEventPlace();
    }
    if (!this.accompanyingCommercialParticipantsData) {
      this.accompanyingCommercialParticipantsData = new AccompanyingCommercialParticipation();
    }

    if (!this.summitSpeakersParticipants) {
      this.summitSpeakersParticipants = new SharedSummitSpeakersParticipantsModel();
    }
    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new SharedSummitEventAttachment();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new SharedSummitEventSummary();
    }

    return {
      'event-details': this.summitClassificationAndTitle.buildForm(),
      'event-attendance': this.summitAttendance.buildForm(),
      'event-date': this.summitDate.buildForm(),
      'event-owner': this.summitOwnerAndStaff.buildForm(),
      'event-manager-modal': this.informativeManagerModalDataModel.buildForm(),
      'event-location': this.summitPlace.buildForm(),
      'event-participants': this.accompanyingCommercialParticipantsData.buildForm(),
      'event-speakers': this.summitSpeakersParticipants.buildForm(),
      attachments: this.serviceAttachmentModel.buildForm(),
      'order-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
