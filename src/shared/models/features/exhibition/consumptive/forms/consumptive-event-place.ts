import { Validators } from "@angular/forms";
import { EventLocation } from "../../informative/forms/informativeEventLocation"

export class ConsumptiveEventPlace extends EventLocation {
  declare siteOwnerApprovalDocId: string;
  override buildForm() {
    const form = super.buildForm() as any;
    delete form.productOwnershipDocId;
    form.siteOwnerApprovalDocId = [this.siteOwnerApprovalDocId]
    return form;
  }
}
