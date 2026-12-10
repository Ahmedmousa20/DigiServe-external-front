import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

// THIS PARTISIPANT STEP
// @InterceptModel({ send, receive })
export class ConsumptiveEventPreview {
  declare internationalParticipantsCount: number;
  declare localParticipantsCount: number;
  declare hasEventSponsors?: boolean;
  declare hasAccompanyingEvents?: boolean;
  declare otherTargetEntity: string;
  declare consumptiveProduct?: any[];
  declare consumptiveSideEvent: any[];
  declare consumptiveSponsors: any[];
  declare consumptiveTargetEntities?: any[];
  declare otherProduct?: string;

  buildForm() {
    const {
      internationalParticipantsCount,
      localParticipantsCount,
      hasEventSponsors,
      hasAccompanyingEvents,
      otherTargetEntity,
      consumptiveProduct,
      consumptiveSideEvent,
      consumptiveSponsors,
      consumptiveTargetEntities,
      otherProduct,
    } = this;

    return {
      internationalParticipantsCount: [
        internationalParticipantsCount,
        [Validators.required, Validators.min(0)],
      ],
      localParticipantsCount: [localParticipantsCount, [Validators.required, Validators.min(0)]],
      hasEventSponsors: [hasEventSponsors ?? true],
      hasAccompanyingEvents: [hasAccompanyingEvents ?? true],
      // notBlank: whitespace only shows "required" instead of being accepted
      otherTargetEntity: [otherTargetEntity, [Validators.required, notBlank()]],
      consumptiveProduct: [consumptiveProduct],
      consumptiveSideEvent: [consumptiveSideEvent],
      consumptiveSponsors: [consumptiveSponsors],
      consumptiveTargetEntities: [consumptiveTargetEntities, Validators.required],
      otherProduct: [otherProduct],
    };
  }
}
