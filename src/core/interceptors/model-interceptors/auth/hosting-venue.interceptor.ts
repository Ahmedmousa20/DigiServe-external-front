import {
  dateToTimeOnlyString,
  formatDateToUtcMidnightISO,
  parseServerDateAsLocalDateOnly,
} from '@core/utils/general-helper';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
import { ModelInterceptorContract } from 'cast-response';

export class HostingVenueInterceptor implements ModelInterceptorContract<HostingVenue> {
  receive(data: any): HostingVenue {
    let model = new HostingVenue();
    if (!data) return model;
    model = { ...data };
    // API returns ISO date strings; bind them as local date-only Dates (avoids TZ day shift).
    ['issueDate', 'dueDate', 'tourismDueDate'].forEach((key) => {
      if ((model as any)[key]) (model as any)[key] = parseServerDateAsLocalDateOnly((model as any)[key]);
    });
    return model;
  }

  send(model: Partial<HostingVenue>): Partial<HostingVenue> {
    const payload: Partial<HostingVenue> & Record<string, any> = { ...model } as HostingVenue;

    if (payload.registrationDataModel) {
      // payload.registrationDataModel.nameAr = 'مقر مستضيف ';
      // payload.registrationDataModel.nameEn = 'headquarter  ';
      payload.registrationDataModel.totalArea = Number(payload.registrationDataModel.totalArea);
      payload.registrationDataModel.totalReceptionArea = Number(
        payload.registrationDataModel.totalReceptionArea
      );
      payload.registrationDataModel.numberParkingSpaces = Number(
        payload.registrationDataModel.numberParkingSpaces
      );
      payload.registrationDataModel.totalRantedArea = Number(
        payload.registrationDataModel.totalRantedArea
      );
      payload.registrationDataModel.roomsCount = Number(payload.registrationDataModel.roomsCount);
      payload.registrationDataModel.starsCount = Number(payload.registrationDataModel.starsCount);
      // Send the picked calendar day as UTC midnight so the date doesn't shift a day on the wire.
      ['issueDate', 'dueDate', 'tourismDueDate'].forEach((key) => {
        const value = (payload.registrationDataModel as any)[key];
        if (value) (payload.registrationDataModel as any)[key] = formatDateToUtcMidnightISO(new Date(value));
      });
    }

    delete payload.hallsDataModel?.hallPhotoIds;
    delete payload.hallsDataModel?.nameAr;
    delete payload.hallsDataModel?.nameEn;
    delete payload.hallsDataModel?.totalArea;
    delete payload.hallsDataModel?.capacity;
    delete payload.verifyDataModel?.isVerified;
    // linkedAccountId travels in the PUT route, not the body; the WriteModel rejects `id`.
    delete payload.id;
    return payload;
  }
}
