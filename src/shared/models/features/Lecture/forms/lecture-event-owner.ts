import { LectureEventOwnerInterceptor } from '@core/interceptors/model-interceptors/lecture/new/forms/lecture-event-owner.interceptor';
import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureEventOwnerInterceptor();

@InterceptModel({ send, receive })
export class LectureEventOwner {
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
      isGovernmentAgency: [isGovernmentAgency ?? true],
      insideTheKingdom: [insideTheKingdom ?? true],
      fkEventManagerId: [fkEventManagerId, []],
      // Conditional: required when insideTheKingdom is true
      unifiedNumber: [unifiedNumber, [Validators.maxLength(10)]],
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
