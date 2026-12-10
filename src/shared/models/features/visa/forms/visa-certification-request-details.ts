import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

export class CertificationRequestDetails {
  ministryOfForeignAffairsRequestNumber!: string;
  visasCount!: number;
  notes!: string;
  declare fkServiceId: number;
  declare parentRequestNumber: string;
  declare requestNumber?: string;

  buildForm() {
    return {
      ministryOfForeignAffairsRequestNumber: [
        this.ministryOfForeignAffairsRequestNumber,
        [
          Validators.required,
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      visasCount: [this.visasCount, [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]],
      notes: [this.notes ,[Validators.required]],
      fkServiceId: [this.fkServiceId],
      parentRequestNumber: [this.parentRequestNumber],
      requestNumber: [this.requestNumber],
    };
  }
}
