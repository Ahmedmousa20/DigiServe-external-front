import { ModificationDateInterceptor } from '@core/interceptors/model-interceptors/gathering/Modification/forms/ModificationDate.interceptor';
import { ModificationGeneralDataInterceptor } from '@core/interceptors/model-interceptors/gathering/Modification/forms/ModificationGeneralData.Interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new ModificationGeneralDataInterceptor();

@InterceptModel({ send, receive })
export class ModificationGeneralData {
  // --- Date props (Gregorian/Hijri + times) ---
  declare id?: Number | Date | null;
  declare requestNumber?: string | Date | null;

  declare fKParentId?: Number | null;  // للعرض فقط

  declare isDateChanged?: boolean | null;    // للعرض فقط
  declare isPlaceChanged?: boolean | null;    // للعرض فقط




  buildForm() {
    const {
     id,
     requestNumber,
fKParentId,
     isDateChanged,
     isPlaceChanged



    } = this;

    return {


        id: [id ?? null, []],
        requestNumber: [requestNumber ?? null, []],
        fKParentId: [fKParentId ?? null, []],

        isDateChanged: [isDateChanged ?? false, []],
        isPlaceChanged: [isPlaceChanged ?? false, []],




    };
  }
}
