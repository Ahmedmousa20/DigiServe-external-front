import {
  dateToTimeOnlyString,
  formatDateToUtcMidnightISO,
  parseServerDateAsLocalDateOnly,
} from '@core/utils/general-helper';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
import { ProfessionalScientificHealthAssociation } from '@shared/models/auth/professional-scientific-health-association/professional-scientific-health-association';
import { ModelInterceptorContract } from 'cast-response';

export class ProfessionalScientificHealthAssociationInterceptor implements ModelInterceptorContract<ProfessionalScientificHealthAssociation> {
  receive(data: any): ProfessionalScientificHealthAssociation {
    let model = new ProfessionalScientificHealthAssociation();
    if (!data) return model;
    model = { ...data };
    // API returns ISO date strings; bind them as local date-only Dates (avoids TZ day shift).
    ['registryStartDate', 'registryEndDate'].forEach((key) => {
      if ((model as any)[key]) (model as any)[key] = parseServerDateAsLocalDateOnly((model as any)[key]);
    });
    return model;
  }

  send(model: Partial<ProfessionalScientificHealthAssociation>): Partial<ProfessionalScientificHealthAssociation> {
    const payload: Partial<ProfessionalScientificHealthAssociation> & Record<string, any> = { ...model } as ProfessionalScientificHealthAssociation;


    delete payload.verifyDataModel?.isVerified;
    // linkedAccountId travels in the PUT route, not the body; the WriteModel rejects `id`.
    delete payload.id;
    // Send the picked calendar day as UTC midnight so the date doesn't shift a day on the wire.
    if (payload.registrationDataModel) {
      ['registryStartDate', 'registryEndDate'].forEach((key) => {
        const value = (payload.registrationDataModel as any)[key];
        if (value) (payload.registrationDataModel as any)[key] = formatDateToUtcMidnightISO(new Date(value));
      });
    }
    return payload;
  }
}
