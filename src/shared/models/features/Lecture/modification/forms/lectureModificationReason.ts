import { EDIT_REQUEST_REASON_VALIDATOR } from '@shared/validators/edit-request-reason.validator';
import { LectureModificationReasonInterceptor } from "@core/interceptors/model-interceptors/lecture/modification/forms/lectureModificationReason.interceptor";
import { InterceptModel } from "cast-response";

const { send, receive } = new LectureModificationReasonInterceptor();
@InterceptModel({ send, receive })
export class LectureModificationReason{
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
