import { Validators } from "@angular/forms";
import { EventOwnerInformative } from "@shared/models/features/exhibition/informative/forms/informativeEventOwner";
import { CustomValidators } from "@shared/validators/custom-validators";

export class SharedSummitEventOwner {
  //  Group 4: event-owner-details
  declare numberOfPermanentJobs: number;
  declare numberOfTemporaryJobs: number;
  declare fkEventManagerId: string;
  // updates
  declare isEventOwnerGovernmentOrOther: boolean;
  declare isInsideKingdom: boolean | null;
  declare unifiedNumber: string | null;
  declare ownerEntityName: string | null;
  declare responsiblePersonName: string | null;
  declare mobileNumber: string | null;
  declare email: string | null;
  declare authorizationLetterAttachmentDocId: any[] | null;
  declare businessActivity: string | null;

  // TEMPORARY PROPRETY WILL DELETE IN SEND REQUEST
  declare mangersData?: string;

  buildForm() {
    const {
      numberOfPermanentJobs,
      numberOfTemporaryJobs,
      fkEventManagerId,
      isEventOwnerGovernmentOrOther,
      isInsideKingdom,
      unifiedNumber,
      ownerEntityName,
      responsiblePersonName,
      mobileNumber,
      email,
      authorizationLetterAttachmentDocId,
      businessActivity,
      mangersData,
    } = this;

    return {
      numberOfPermanentJobs: [
        numberOfPermanentJobs,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      numberOfTemporaryJobs: [
        numberOfTemporaryJobs,
        [Validators.required, Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      fkEventManagerId: [fkEventManagerId, [Validators.required]],

      isEventOwnerGovernmentOrOther: [
        isEventOwnerGovernmentOrOther ? isEventOwnerGovernmentOrOther : true,
      ],
      isInsideKingdom: [isInsideKingdom ? isInsideKingdom : true],
      unifiedNumber: [
        unifiedNumber,
        [
          CustomValidators.pattern('UNIFIED_NUMBER'),
        ],
      ],
      ownerEntityName: [
        ownerEntityName,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      responsiblePersonName: [
        responsiblePersonName,
        [
          Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
        ],
      ],
      mobileNumber: [
        mobileNumber,
        [CustomValidators.pattern('NUMBER_WITH_COUNTRY_CODE'), Validators.maxLength(CustomValidators.defaultLengths.PHONE_NUMBER_MAX)],
      ],
      email: [email, [CustomValidators.pattern('EMAIL')]],
      authorizationLetterAttachmentDocId: [authorizationLetterAttachmentDocId, [Validators.required]],
      businessActivity: [businessActivity],
      mangersData: [this.mangersData],
    };
  }
}
