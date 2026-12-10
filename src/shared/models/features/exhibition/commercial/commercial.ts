import { CommercialInterceptor } from './../../../../../core/interceptors/model-interceptors/exhibition/commercial-interceptor';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CommercialEventDetails } from './forms/commercial-event-details';
import { CommercialEventAttendence } from './forms/commercial-event-attendence';
import { CommercialEventDate } from './forms/commercial-event-date';
import { CommercialEventOwner } from './forms/commercial-event-owner';
import { CommercialManagerModal } from './forms/commercial-event-mangerModal';
import { CommercialEventPlace } from './forms/commercial-event-place';
import { CommercialEventAttachment } from './forms/commercial-event-attachment';
import { CommercialEventSummary } from './forms/commercial-event-summary';
import { CommercialEventPreview } from './forms/commercial-event-preview';

const { send, receive } = new CommercialInterceptor();
@InterceptModel({ send, receive })
export class Commercial extends BaseCrudModel<Commercial, CommercialService> {

  $$__service_name__$$: string = 'CommercialService';

  declare commercialClassificationAndTitle: CommercialEventDetails;
  declare commercialAttendance: CommercialEventAttendence;
  declare commercialDate: CommercialEventDate;
  declare commercialOwnerAndStaff: CommercialEventOwner;
  declare informativeManagerModalDataModel: CommercialManagerModal;
  declare commercialPlace: CommercialEventPlace;
  declare commercialParticipantsData :CommercialEventPreview
  declare serviceAttachmentModel: CommercialEventAttachment;
  declare termsAndConditionsAgreement: CommercialEventSummary;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.commercialClassificationAndTitle) {
      this.commercialClassificationAndTitle = new CommercialEventDetails();
    }

    if (!this.commercialAttendance) {
      this.commercialAttendance = new CommercialEventAttendence();
    }

    if (!this.commercialDate) {
      this.commercialDate = new CommercialEventDate();
    }

    if (!this.commercialOwnerAndStaff) {
      this.commercialOwnerAndStaff = new CommercialEventOwner();
    }

    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new CommercialManagerModal();
    }

    if (!this.commercialPlace) {
      this.commercialPlace = new CommercialEventPlace();
    }
    if (!this.commercialParticipantsData) {
      this.commercialParticipantsData = new CommercialEventPreview();
    }

    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new CommercialEventAttachment();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new CommercialEventSummary();
    }


    return {
      'event-details': this.commercialClassificationAndTitle.buildForm(),
      'event-attendance': this.commercialAttendance.buildForm(),
      'event-date': this.commercialDate.buildForm(),
      'event-owner': this.commercialOwnerAndStaff.buildForm(),
      'event-manager-modal': this.informativeManagerModalDataModel.buildForm(),
      'event-location': this.commercialPlace.buildForm(),
      'commercial-participants': this.commercialParticipantsData.buildForm(),
      'informative-attachments': this.serviceAttachmentModel.buildForm(),
      'informative-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
