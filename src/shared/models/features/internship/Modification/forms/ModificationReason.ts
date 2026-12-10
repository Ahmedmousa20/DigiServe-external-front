import { EDIT_REQUEST_REASON_VALIDATOR } from '@shared/validators/edit-request-reason.validator';
import { ModificationReasonInterceptor } from "@core/interceptors/model-interceptors/Internship/Modification/forms/ModificationReason.interceptor";
import { InterceptModel } from "cast-response";

const { send, receive } = new ModificationReasonInterceptor();
@InterceptModel({ send, receive })
export class ModificationReason{
declare editReason?: string;
 declare note?: string;
  buildForm() {
    const {
      editReason,
      note,
    } = this;
    return {
      editReason: [editReason, EDIT_REQUEST_REASON_VALIDATOR],
      note: [note],
    };
  }
}
