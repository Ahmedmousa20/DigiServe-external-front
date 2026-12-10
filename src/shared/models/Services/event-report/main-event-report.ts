import { Validators } from '@angular/forms';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { EventReportInterceptor } from '@core/interceptors/model-interceptors/event-report/event-report.interceptor';
import { EventReportService } from '@core/services/event-report/event-report.service';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InterceptModel } from 'cast-response';

const { send, receive } = new EventReportInterceptor();

@InterceptModel({ send, receive })
export class MainEventReport {
  // override $$__service_name__$$: string = 'EventReportService';
  requestNumber?: string;
  applicationNumber?: string;
  localAttendees?: number;
  internationalAttendees?: number;
  participatingCountries?: number;
  serviceId?: number;
  activities?: string;
  notes?: string;
  challenges?: string;
  facebookAccountLink?: string;
  xAccountLink?: string;
  linkedenAccountLink?: string;
  youtubeAccountLink?: string;

  constructor() {
    // super();
  }

  buildForm() {
    const model = this;

    return {
      controls: {
        requestNumber: [model?.requestNumber, [Validators.required]],
        applicationNumber: [model?.applicationNumber, [Validators.required]],
        localAttendees: [model?.localAttendees, [Validators.required]],
        internationalAttendees: [model?.internationalAttendees, [Validators.required]],
        participatingCountries: [model?.participatingCountries, [Validators.required]],
        serviceId: [model?.serviceId, [Validators.required]],
        activities: [model?.activities, [Validators.required]],
        notes: [model?.notes, [Validators.required]],
        challenges: [model?.challenges, [Validators.required]],
        facebookAccountLink: [
          model?.facebookAccountLink,
          [CustomValidators.pattern('INVALID_URL')],
        ],
        xAccountLink: [model?.xAccountLink, [CustomValidators.pattern('INVALID_URL')]],
        linkedenAccountLink: [
          model?.linkedenAccountLink,
          [CustomValidators.pattern('INVALID_URL')],
        ],
        youtubeAccountLink: [model?.youtubeAccountLink, [CustomValidators.pattern('INVALID_URL')]],
      },
    };
  }
}
