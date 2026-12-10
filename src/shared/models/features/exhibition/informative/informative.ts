import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { InterceptModel } from 'cast-response';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { Validators } from '@angular/forms';
import { Service } from '../../Master/Service/service';
import { EventDetails } from './forms/informativeEventDetails';
import { EventAttendance } from './forms/informativeEventAttendance';
import { EventDate } from './forms/informativeEventDate';
import { EventOwner } from '../../workshop/forms';
import { EventManagerModal } from './forms/informativeEventManagerModal';
import { InformativeAttachments } from './forms/informativeAttachment';
import { OrderSummary } from './forms/informativeOrderSummary';
import { EventOwnerInformative } from './forms/informativeEventOwner';
import { InformativeEventPlace } from './forms/informative-event-place';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

const { send, receive } = new InformativeInterceptor();
@InterceptModel({ send, receive })
export class Informative extends BaseCrudModel<Informative, InformativeService> {
  $$__service_name__$$: string = 'InformativeService';
  declare informativeMainData: EventDetails;
  declare informativeAttendance: EventAttendance;
  declare informativeDate: EventDate;
  declare informativeEventManager: EventOwnerInformative;
  declare informativeManagerModalDataModel: EventManagerModal;
  declare informativePlace: InformativeEventPlace;
  declare serviceAttachmentModel: InformativeAttachments;
  declare termsAndConditionsAgreement: OrderSummary;
  declare requestNumber?: string;
  declare id: number;

  constructor() {
    super();
  }

  buildForm() {
    if (!this.informativeMainData) {
      this.informativeMainData = new EventDetails();
    }

    if (!this.informativeAttendance) {
      this.informativeAttendance = new EventAttendance();
    }

    if (!this.informativeDate) {
      this.informativeDate = new EventDate();
    }

    if (!this.informativeEventManager) {
      this.informativeEventManager = new EventOwnerInformative();
    }

    if (!this.informativeManagerModalDataModel) {
      this.informativeManagerModalDataModel = new EventManagerModal();
    }

    if (!this.informativePlace) {
      this.informativePlace = new InformativeEventPlace();
    }

    if (!this.serviceAttachmentModel) {
      this.serviceAttachmentModel = new InformativeAttachments();
    }

    if (!this.termsAndConditionsAgreement) {
      this.termsAndConditionsAgreement = new OrderSummary();
    }

    return {
      'event-details': this.informativeMainData.buildForm(),
      'event-attendance': this.informativeAttendance.buildForm(),
      'event-date': this.informativeDate.buildForm(),
      'event-owner': this.informativeEventManager.buildForm(),
      'event-manager-modal': this.informativeManagerModalDataModel.buildForm(),
      'event-location': this.informativePlace.buildForm(),
      'informative-attachments': this.serviceAttachmentModel.buildForm(),
      'informative-summary': this.termsAndConditionsAgreement.buildForm(),
    };
  }
}
