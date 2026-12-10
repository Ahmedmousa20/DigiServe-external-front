import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

import { CustomValidators } from '@shared/validators/custom-validators';

import { InternshipModificationBaseRequestReadModel } from './internshipModificationBaseRequestReadModel';
import { InternshipModificationReadModel } from './internshipModificationReadModel';
import { InternshipModificationSummaryInterceptor } from '@core/interceptors/model-interceptors/services/internship/modifications/internship-modification-summary.interceptor';
import { MeetingRequestApprovalReadModel } from '@shared/models/features/workshop/workhop/meeting-request-approval-readmodel';

const { send, receive } = new InternshipModificationSummaryInterceptor();

@InterceptModel({ send, receive })
export class InternshipModificationSummaryReadModel extends BaseCrudModel<
  InternshipModificationSummaryReadModel,
  any
> {
  override $$__service_name__$$: string = 'InternshipModificationSummaryService';
  declare id: number;

  // MAIN workshop request number (the parent)
  declare requestNumber: string;
  declare licenceNumber: number;

  declare baseRequest: InternshipModificationBaseRequestReadModel;
  declare modification: InternshipModificationReadModel;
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
        bookingAttachmentDocId: [mod?.bookingAttachmentDocId ? [mod.bookingAttachmentDocId] : [], []],
      },
    };
  }
}
