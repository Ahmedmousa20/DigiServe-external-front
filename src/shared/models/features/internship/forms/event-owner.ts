import { Validators } from '@angular/forms';
import { eventOwnerInterceptor } from '@core/interceptors/model-interceptors/Internship/forms/event-owner.interceptor';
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
      isGovernmentAgency: [isGovernmentAgency ?? null, [Validators.required]],
      // Conditional: required only when isGovernmentAgency is true (applied dynamically)
      insideTheKingdom: [insideTheKingdom ?? null],
      fkEventManagerId: [fkEventManagerId, [Validators.required]],
      // Conditional: unifiedNumber is NOT required when insideTheKingdom is true
      unifiedNumber: [unifiedNumber, [Validators.maxLength(10)]],
      // Conditional: attachmentUrl is required only when insideTheKingdom is true (applied dynamically)
      attachmentUrl: [attachmentUrl, [Validators.maxLength(400)]],
      // Conditional: required when insideTheKingdom is false
      ownerName: [ownerName, [Validators.maxLength(50)]],
      commercialActivityName: [commercialActivityName, [Validators.maxLength(50)]],
      officialAssigneeName: [officialAssigneeName, [Validators.maxLength(50)]],
      email: [email, [Validators.maxLength(50), Validators.email]],
      phoneNumber: [phoneNumber, [Validators.maxLength(50)]],
    };
  }
}
