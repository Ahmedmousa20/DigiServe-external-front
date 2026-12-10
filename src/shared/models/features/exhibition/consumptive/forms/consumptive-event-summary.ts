import { Validators } from "@angular/forms";
import { OrderSummary } from "../../informative/forms/informativeOrderSummary";

export class ConsumptiveEventSummary extends OrderSummary {
  declare agreeAllocateSpaceForFamiliesAndArtisans : boolean;
   override buildForm() {
    const form = super.buildForm() as any;
    form.agreeAllocateSpaceForFamiliesAndArtisans = [
        this.agreeAllocateSpaceForFamiliesAndArtisans !== undefined ? this.agreeAllocateSpaceForFamiliesAndArtisans : false,
        [Validators.requiredTrue],
      ,];
    return form;
  }
}
