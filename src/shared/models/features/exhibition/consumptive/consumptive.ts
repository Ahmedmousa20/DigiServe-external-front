import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { ConsumptiveInterceptor } from '@core/interceptors/model-interceptors/exhibition/consumptive-interceptor';
import { ConsumptiveEventDetails } from './forms/consumptive-event-details';
import { ConsumptiveEventAttendence } from './forms/consumptive-event-attendence';
import { ConsumptiveEventDate } from './forms/consumptive-event-date';
import { ConsumptiveEventOwner } from './forms/consumptive-event-owner';
import { ConsumptiveManagerModal } from './forms/consumptive-event-mangerModal';
import { ConsumptiveEventPlace } from './forms/consumptive-event-place';
import { ConsumptiveEventPreview } from './forms/consumptive-event-preview';
import { ConsumptiveEventAttachment } from './forms/consumptive-event-attachment';
import { ConsumptiveEventSummary } from './forms/consumptive-event-summary';

const { send, receive } = new ConsumptiveInterceptor();
@InterceptModel({ send, receive })
export class Consumptive extends BaseCrudModel<Consumptive, ConsumptiveService> {
  $$__service_name__$$: string = 'ConsumptiveService';

  declare consumptiveClassificationAndTitle: ConsumptiveEventDetails;
  declare consumptiveAttendance: ConsumptiveEventAttendence;
  declare consumptiveDate: ConsumptiveEventDate;
  declare consumptiveOwnerAndStaff: ConsumptiveEventOwner;
  declare informativeManagerModalDataModel: ConsumptiveManagerModal;
  declare consumptivePlace: ConsumptiveEventPlace;
  declare consumptiveParticipantsData: ConsumptiveEventPreview;
  declare serviceAttachmentModel: ConsumptiveEventAttachment;
  declare termsAndConditionsAgreement: ConsumptiveEventSummary;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.consumptiveClassificationAndTitle) {
      this.consumptiveClassificationAndTitle = new ConsumptiveEventDetails();
    }

    if (!this.consumptiveAttendance) {
      this.consumptiveAttendance = new ConsumptiveEventAttendence();
    }

    if (!this.consumptiveDate) {
      this.consumptiveDate = new ConsumptiveEventDate();
    }

    if (!this.consumptiveOwnerAndStaff) {
      this.consumptiveOwnerAndStaff = new ConsumptiveEventOwner();
    }

    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new ConsumptiveManagerModal();
    }

    if (!this.consumptivePlace) {
      this.consumptivePlace = new ConsumptiveEventPlace();
    }
    if (!this.consumptiveParticipantsData) {
      this.consumptiveParticipantsData = new ConsumptiveEventPreview();
    }

    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new ConsumptiveEventAttachment();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new ConsumptiveEventSummary();
    }

    return {
      'event-details': this.consumptiveClassificationAndTitle.buildForm(),
      'event-attendance': this.consumptiveAttendance.buildForm(),
      'event-date': this.consumptiveDate.buildForm(),
      'event-owner': this.consumptiveOwnerAndStaff.buildForm(),
      'event-manager-modal': this.informativeManagerModalDataModel.buildForm(),
      'event-location': this.consumptivePlace.buildForm(),
      'consumptive-participants': this.consumptiveParticipantsData.buildForm(),
      'consumptive-attachments': this.serviceAttachmentModel.buildForm(),
      'consumptive-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
