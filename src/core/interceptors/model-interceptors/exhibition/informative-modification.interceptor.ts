import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { ModelInterceptorContract } from 'cast-response';
import {
  dateToTimeOnlyString,
  formatDateToUtcMidnightISO,
  parseServerDateAsLocalDateOnly,
  timeOnlyToDate,
} from '@core/utils/general-helper';

export class InformativeModificationInterceptor
  implements ModelInterceptorContract<InformativeModification>
{
  receive(model: InformativeModification): InformativeModification {
    const d = model?.informativeDateModel;
    if (!d) return model;

    // ✅ dates from server -> Date (local date-only)
    if (typeof d.issueDateGregorian === 'string') {
      d.issueDateGregorian = parseServerDateAsLocalDateOnly(d.issueDateGregorian);
    }
    if (typeof d.dueDateGregorian === 'string') {
      d.dueDateGregorian = parseServerDateAsLocalDateOnly(d.dueDateGregorian);
    }

    // ✅ times: keep your current logic
    const timeFrom = d.timeFrom;
    const timeTo = d.timeTo;

    d.timeFrom = timeOnlyToDate(
      timeFrom instanceof Date ? dateToTimeOnlyString(timeFrom) : timeFrom
    );
    d.timeTo = timeOnlyToDate(timeTo instanceof Date ? dateToTimeOnlyString(timeTo) : timeTo);

    return model;
  }

  send(model: Partial<InformativeModification>): Partial<InformativeModification> {
    const payload: any = structuredClone(model);

    /* -----------------------------------------
     * 1️⃣ Convert time fields to HH:mm:ss
     * ----------------------------------------- */

    const d =
      payload.informativeModificationModel?.informativeDateModel ?? payload.informativeDateModel;

    if (d) {
      if (d.issueDateGregorian instanceof Date)
        d.issueDateGregorian = formatDateToUtcMidnightISO(d.issueDateGregorian);
      if (d.dueDateGregorian instanceof Date)
        d.dueDateGregorian = formatDateToUtcMidnightISO(d.dueDateGregorian);

      if (d.timeFrom instanceof Date) {
        d.timeFrom = dateToTimeOnlyString(d.timeFrom);
      }
      if (d.timeTo instanceof Date) {
        d.timeTo = dateToTimeOnlyString(d.timeTo);
      }
    }

    /* -----------------------------------------
     * 2️⃣ Remove unwanted root fields
     * ----------------------------------------- */

    [
      'informativeId',
      'nameAr',
      'nameEn',
      'serviceNameAr',
      'serviceNameEn',
      'fkServiceId',
      'informativePlaceModel',
      'informativeDateModel',
      'requestNumber',
      'id',
      '$$__service_name__$$',
    ].forEach((key) => delete payload[key]);

    /* -----------------------------------------
     * 3️⃣ Remove nested frontend-only fields
     * ----------------------------------------- */

    const deepDeleteKey = (obj: any, key: string) => {
      if (!obj || typeof obj !== 'object') return;
      if (key in obj) delete obj[key];
      for (const v of Object.values(obj)) {
        if (v && typeof v === 'object') deepDeleteKey(v, key);
      }
    };

    [
      'languageService',
      'endDateHijri',
      'startDateHijri',
      'siteClassification',
      'municipalLicense',
      'informativeDate',
      'informativePlace',
      '$$__service_name__$$',
    ].forEach((key) => deepDeleteKey(payload, key));

    return payload;
  }
}
