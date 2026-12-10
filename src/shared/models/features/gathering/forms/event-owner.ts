import { eventOwnerInterceptor } from '@core/interceptors/model-interceptors/gathering/forms/event-owner.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { CustomValidators } from '@shared/validators/custom-validators';

const { send, receive } = new eventOwnerInterceptor();

@InterceptModel({ send, receive })
export class EventOwner {
  // meetingRequestOwnerDataModel
  declare isGovernmentAgency: boolean;
  declare insideTheKingdom: boolean;
  declare unifiedNumber: string;
  declare attachmentUrl: string;
  declare fkEventManagerId: number;
  declare ownerName: string;
  declare commercialActivityName: string;
  declare officialAssigneeName: string;
  declare email: string;
  declare phoneNumber: string;

  buildForm() {
    const {
      isGovernmentAgency,
      insideTheKingdom,
      unifiedNumber,
      attachmentUrl,
      fkEventManagerId,
      ownerName,
      commercialActivityName,
      officialAssigneeName,
      email,
      phoneNumber,
    } = this;

    return {
      // Backend field names (exact match with JSON) - with BE validation rules
      isGovernmentAgency: [isGovernmentAgency ?? true, [Validators.required]],
      insideTheKingdom: [insideTheKingdom ?? true, [Validators.required]],
      fkEventManagerId: [fkEventManagerId, [Validators.required]],
      // Conditional: required when insideTheKingdom is true
      unifiedNumber: [unifiedNumber, [CustomValidators.pattern('UNIFIED_NUMBER')]],
      attachmentUrl: [attachmentUrl, []],
      // Conditional: required when insideTheKingdom is false
      ownerName: [ownerName, [ Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),]],
      commercialActivityName: [commercialActivityName, [Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)]],
      officialAssigneeName: [officialAssigneeName, [ Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),]],
      email: [email, [Validators.maxLength(50), CustomValidators.pattern('EMAIL')]],
      phoneNumber: [phoneNumber, [CustomValidators.pattern('NUMBER_WITH_COUNTRY_CODE') , Validators.maxLength (CustomValidators.defaultLengths.PHONE_NUMBER_MAX)]],
    };
  }
}

