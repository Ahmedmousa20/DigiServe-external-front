import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { EventAttachmentsComponent } from '@features/pages/exhibition/non-profit-exhibition/non-profit-new/event-attachments/event-attachments.component';
import { EventLocation } from './informativeEventLocation';

// const { send, receive } = new InformativeInterceptor();

// @InterceptModel({ send, receive })
export class EventOwnerInformative   {
  //  Group 4: event-owner-details
  declare numberOfPermanentJobs: number;
  declare numberOfTemporaryJobs: number;
  declare fkEventManagerId: string;
  // updates
  declare isEventOwnerGovernmentOrOther: boolean;
  declare isInsideKingdom: boolean;
  declare unifiedNumber: string;
  declare ownerEntityName: string;
  declare responsiblePersonName: string;
  declare mobileNumber: string;
  declare email: string;
  declare authorizationLetterAttachmentDocId: any[]; ;
  declare businessActivity: string;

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
        [Validators.required,Validators.min(1), Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      numberOfTemporaryJobs: [
        numberOfTemporaryJobs,
        [Validators.required, Validators.min(1), Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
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
        [ CustomValidators.pattern('NUMBER_WITH_COUNTRY_CODE') , Validators.maxLength (CustomValidators.defaultLengths.PHONE_NUMBER_MAX)],
      ],
      email: [email, [ CustomValidators.pattern('EMAIL')]],
      authorizationLetterAttachmentDocId: [authorizationLetterAttachmentDocId , [Validators.required]],
      businessActivity: [businessActivity],
      mangersData: [this.mangersData],
    };
  }
}
