import { eventOwnerInterceptor } from '@core/interceptors/model-interceptors/workshop/forms/event-owner.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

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
      unifiedNumber: [unifiedNumber, [Validators.maxLength(10)]],
      attachmentUrl: [attachmentUrl, [Validators.maxLength(400)]],
      // Conditional: required when insideTheKingdom is false
      ownerName: [ownerName, [Validators.maxLength(250)]],
      commercialActivityName: [commercialActivityName, [Validators.maxLength(250)]],
      officialAssigneeName: [officialAssigneeName, [Validators.maxLength(250)]],
      email: [email, [Validators.maxLength(250), Validators.email]],
      phoneNumber: [phoneNumber, [Validators.maxLength(250)]],
    };
  }
}
