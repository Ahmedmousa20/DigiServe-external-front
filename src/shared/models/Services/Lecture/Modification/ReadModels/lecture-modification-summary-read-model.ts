import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

import { CustomValidators } from '@shared/validators/custom-validators';


import { RequestActionLog } from '@shared/models/Services/workshops/modification/readModels/request-action-log';
import { LectureModificationSummaryInterceptor } from '@core/interceptors/model-interceptors/services/Lecture/Modification/lecture-modification-summary.interceptor';
import { ModificationBaseRequestReadModel } from '@shared/models/Services/workshops/modification/readModels/modification-base-request-read-model';
import { MeetingModificationReadModel } from '@shared/models/Services/workshops/modification/readModels/meeting-modification-read-model';

const { send, receive } = new LectureModificationSummaryInterceptor();

@InterceptModel({ send, receive })
export class LectureModificationSummaryReadModel extends BaseCrudModel<
  LectureModificationSummaryReadModel,
  any
> {
  override $$__service_name__$$: string = 'lectureModificationSummaryService';

  declare id: number;

  // MAIN lecture request number (the parent)
  declare requestNumber: string;
  declare licenceNumber: number;

  declare baseRequest: ModificationBaseRequestReadModel;
  declare modification: MeetingModificationReadModel;
  declare submissionDate: string | Date | null;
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
