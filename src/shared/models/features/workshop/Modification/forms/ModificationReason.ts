import { ModificationReasonInterceptor } from '@core/interceptors/model-interceptors/workshop/Modification/forms/ModificationReason.interceptor';
import { Validators } from "@angular/forms";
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
      editReason: [editReason, [Validators.required]],
      note: [note],
    };
  }
}
