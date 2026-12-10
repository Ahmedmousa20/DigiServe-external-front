import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { SharedSummitEventDates } from '../summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventDetails } from '../summit-shared-model/summit-shared-event-details';
import { SharedSummitEventOwner } from '../summit-shared-model/summit-shared-event-owner';
import { SharedSummitEventPlace } from '../summit-shared-model/summit-shared-event-place';
import { SharedSummitEventAttachment } from '../summit-shared-model/summit-shared-event-attachment';
import { SharedSummitEventSummary } from '../summit-shared-model/summit-shared-event-summary';
import { CommercialManagerModal } from '../../exhibition/commercial/forms/commercial-event-mangerModal';
import { SharedSummitSpeakersParticipantsModel } from '../summit-shared-model/summit-shared-speakers-participants';
import { SeminarInterceptor } from '@core/interceptors/model-interceptors/summit/seminar/seminar-interceptor';
import { SeminarAttendance } from './forms/seminar-attendence';
import { SeminarService } from '@core/services/features/summit/seminar.service';
import { SeminarParticipation } from './forms/seminar-participation';

const { send, receive } = new SeminarInterceptor();
@InterceptModel({ send, receive })
export class Seminar extends BaseCrudModel<Seminar, SeminarService> {
  $$__service_name__$$: string = 'SeminarService';

  declare summitClassificationAndTitle: SharedSummitEventDetails;
  declare summitAttendance: SeminarAttendance;
  declare summitDate: SharedSummitEventDates;
  declare summitOwnerAndStaff: SharedSummitEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare summitPlace: SharedSummitEventPlace;
  declare seminarParticipantsData: SeminarParticipation;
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
      this.summitAttendance = new SeminarAttendance();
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
    if (!this.seminarParticipantsData) {
      this.seminarParticipantsData = new SeminarParticipation();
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
      'event-participants': this.seminarParticipantsData.buildForm(),
      'event-speakers': this.summitSpeakersParticipants.buildForm(),
      'attachments': this.serviceAttachmentModel.buildForm(),
      'order-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
