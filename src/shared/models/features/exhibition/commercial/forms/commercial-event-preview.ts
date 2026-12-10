import { ValidatorFn, Validators } from '@angular/forms';
import { ValidationErrorKeyEnum } from '@core/enums/validation-error-key-enum';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';

type CommercialProduct = { participationRate?: string | number | null };

const MIN_COMMERCIAL_PRODUCTS = 4;
const MAX_COMMERCIAL_PRODUCTS = 7;
const PARTICIPATION_TOLERANCE = Number.EPSILON * 100 * MAX_COMMERCIAL_PRODUCTS;

export function totalCommercialParticipationRate(products: CommercialProduct[]): number {
  return products.reduce((sum, product) => sum + Number(product?.participationRate ?? 0), 0);
}

export function commercialProductLimitReached(products: CommercialProduct[]): boolean {
  return (
    products.length >= MAX_COMMERCIAL_PRODUCTS ||
    totalCommercialParticipationRate(products) >= 100 - PARTICIPATION_TOLERANCE
  );
}

const validateCommercialProducts: ValidatorFn = ({ value: products }) => {
  if (!Array.isArray(products) || products.length < MIN_COMMERCIAL_PRODUCTS) {
    return { [ValidationErrorKeyEnum.MIN_PRODUCTS_REQUIRED]: true };
  }

  const total = totalCommercialParticipationRate(products);
  const withinProductLimit = products.length <= MAX_COMMERCIAL_PRODUCTS;
  const matchesTotal = Math.abs(total - 100) <= PARTICIPATION_TOLERANCE;
  if (withinProductLimit && matchesTotal) return null;

  return {
    [ValidationErrorKeyEnum.PRODUCTS_MAX_AND_TOTAL]: {
      belowTotal: withinProductLimit && Number.isFinite(total) && total < 100,
    },
  };
};

// @InterceptModel({ send, receive })
export class CommercialEventPreview {
  declare internationalParticipantsCount: number;
  declare localParticipantsCount: number;
  declare hasEventSponsors?: boolean;
  declare hasAccompanyingEvents?: boolean;
  declare otherTargetEntity: string;
  declare hasAssociatedLecturesOrWorkshops?: boolean;
  // declare speakersCount?: number;
  declare exhibitionAssociatedLecturesAndWorkshops?: string;
  declare commercialProduct: any[]
  declare commercialSideEvent: any[]
  declare commercialSponsors: any[]
  declare commercialTargetEntities?: any[]

  buildForm() {
    const {
      internationalParticipantsCount,
      localParticipantsCount,
      hasEventSponsors,
      hasAccompanyingEvents,
      otherTargetEntity,
      hasAssociatedLecturesOrWorkshops,
      // speakersCount,
      exhibitionAssociatedLecturesAndWorkshops,
      commercialProduct,
      commercialSideEvent,
      commercialSponsors,
      commercialTargetEntities
    } = this;

    return {
      internationalParticipantsCount: [
        internationalParticipantsCount,
        [Validators.required, Validators.min(0)],
      ],
      localParticipantsCount: [
        localParticipantsCount,
        [Validators.required, Validators.min(0)],
      ],
      hasEventSponsors: [hasEventSponsors ?? true],
      hasAccompanyingEvents: [hasAccompanyingEvents ?? true],
      // notBlank: whitespace only shows "required" instead of being accepted
      otherTargetEntity: [otherTargetEntity, [Validators.required, notBlank()]],
      hasAssociatedLecturesOrWorkshops: [hasAssociatedLecturesOrWorkshops ? hasAssociatedLecturesOrWorkshops : true],
      // speakersCount: [speakersCount, [ Validators.required]],
      exhibitionAssociatedLecturesAndWorkshops: [
        exhibitionAssociatedLecturesAndWorkshops,
        [
          Validators.required,
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.DESC),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      commercialProduct: [commercialProduct, [validateCommercialProducts]],
      commercialSideEvent: [commercialSideEvent],
      commercialSponsors: [commercialSponsors],
      commercialTargetEntities: [commercialTargetEntities, Validators.required],
    };
  }
}
