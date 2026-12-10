import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

import { CustomValidators } from '@shared/validators/custom-validators';

import { ModificationBaseRequestReadModel } from './modification-base-request-read-model';
import { MeetingModificationReadModel } from './meeting-modification-read-model';
import { WorkshopModificationSummaryInterceptor } from '@core/interceptors/model-interceptors/services/workshops/modifications/workshop-modification-summary.interceptor';
import { RequestActionLog } from './request-action-log';

const { send, receive } = new WorkshopModificationSummaryInterceptor();

@InterceptModel({ send, receive })
export class WorkshopModificationSummaryReadModel extends BaseCrudModel<
  WorkshopModificationSummaryReadModel,
  any
> {
  override $$__service_name__$$: string = 'WorkshopModificationSummaryService';

  declare id: number;

  // MAIN workshop request number (the parent)
  declare requestNumber: string;
  declare licenceNumber: number;

  declare baseRequest: ModificationBaseRequestReadModel;
  declare modification: MeetingModificationReadModel;
  declare requestActionLogs: RequestActionLog[];
  declare totalAttendees?: number;
  // keep compatibility for component usage
  get applicationInbox(): any {
    return this.modification?.applicationInbox;
  }

  /** Build the form structure for validation (edit fields are inside modification) */
  buildForm() {
    const mod = this.modification;

    return {
      controls: {
        nameAr: [
          mod?.nameAr,
          [
            Validators.required,
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
            CustomValidators.pattern('AR_NUM'),
          ],
        ],
        nameEn: [
          mod?.nameEn,
          [
            Validators.required,
            Validators.maxLength(CustomValidators.defaultLengths.ENGLISH_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
            CustomValidators.pattern('ENG_NUM'),
          ],
        ],
        shortName: [
          mod?.shortName,
          [
            Validators.required,
            Validators.maxLength(CustomValidators.defaultLengths.NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          ],
        ],

        // docs (same control names you already use in HTML)
        generalEventPlanDocId: [mod?.generalEventPlanDocId ? [mod.generalEventPlanDocId] : [], []],
        bookingDocId: [mod?.bookingAttachmentDocId ? [mod.bookingAttachmentDocId] : [], []],
      },
    };
  }
}
