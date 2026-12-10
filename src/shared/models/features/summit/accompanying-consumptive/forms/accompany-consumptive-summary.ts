import { Validators } from "@angular/forms";
import { CustomValidators } from "@shared/validators/custom-validators";
import { SharedSummitEventParticipation } from "../../summit-shared-model/summit-shared-event-participation";
import { SharedSummitEventSummary } from "../../summit-shared-model/summit-shared-event-summary";

export class AccompanyingConsumptiveSummary extends SharedSummitEventSummary {
  declare agreeAllocateSpaceForFamiliesAndArtisans: any[];
  declare applicantNotesOnRequest?: string;

  override buildForm( ) {
    const form = super.buildForm() as any;
    form.agreeAllocateSpaceForFamiliesAndArtisans = [
      this.agreeAllocateSpaceForFamiliesAndArtisans !== undefined
        ? this.agreeAllocateSpaceForFamiliesAndArtisans
        : false,
      [Validators.requiredTrue],
    ] ; 
    form.applicantNotesOnRequest =[
              this.applicantNotesOnRequest,
              [
                Validators.maxLength(CustomValidators.defaultLengths.DESC),
                Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
              ],
            ]    
    return form;
  }
}
