import { Validators } from '@angular/forms';
import { EventLocation } from '../../informative/forms/informativeEventLocation';

export class CommercialEventPlace extends EventLocation {
  declare siteOwnerApprovalDocId: string;
  override buildForm() {
    const form = super.buildForm() as any;
    delete form.productOwnershipDocId;
    delete form.generalEventPlanDocId;
    form.siteOwnerApprovalDocId = [this.siteOwnerApprovalDocId, [Validators.required]];
    return form;
  }
}
