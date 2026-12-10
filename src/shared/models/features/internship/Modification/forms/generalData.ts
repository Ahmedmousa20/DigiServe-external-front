import { ModificationGeneralDataInterceptor } from '@core/interceptors/model-interceptors/Internship/Modification/forms/ModificationGeneralData.Interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new ModificationGeneralDataInterceptor();

@InterceptModel({ send, receive })
export class ModificationGeneralData {
  // --- Date props (Gregorian/Hijri + times) ---
  declare id?: Number  | null;
  declare requestNumber?: string  | null;

  declare fkParentId?: Number | null;  // للعرض فقط

  declare isDateChanged?: boolean | null;    // للعرض فقط
  declare isPlaceChanged?: boolean | null;    // للعرض فقط




  buildForm() {
    const {
     id,
     requestNumber,
      fkParentId,
     isDateChanged,
     isPlaceChanged
    } = this;

    return {
        id: [id ?? null, []],
        requestNumber: [requestNumber ?? null, []],
        fkParentId: [fkParentId, []],
        isDateChanged: [isDateChanged ?? false, []],
        isPlaceChanged: [isPlaceChanged ?? false, []],
    };
  }
}
