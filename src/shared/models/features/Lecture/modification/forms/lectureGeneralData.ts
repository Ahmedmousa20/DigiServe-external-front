import { LectureModificationGeneralDataInterceptor } from '@core/interceptors/model-interceptors/lecture/modification/forms/lectureModificationGeneralData.Interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureModificationGeneralDataInterceptor();

@InterceptModel({ send, receive })
export class LectureModificationGeneralData {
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
