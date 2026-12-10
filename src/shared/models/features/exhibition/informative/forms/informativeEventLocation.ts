import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlank } from '@shared/validators/not-blank.validator';
import { notBlankUrl } from '@shared/validators/not-blank-url.validator';

// NOTE IMPORTANT THIS MODEL IS USED IN BOTH INFORMATIVE AND CONSUMPTIVE AND COMMERCIAL SO
// IT MUST NOT ADD OR EDIT ON IT IF U NEED ANY THING MAKE UR CUSTOM THIS VERY IMPORTANT WARINIG
export class EventLocation {
  // Group 5: event-location
  declare siteClassification: string;
  declare fkRegionId: string;
  declare fkCityId: string;
  declare workplanDocId: string;
  declare productOwnershipDocId: string;
  declare bokkEventLocationDocId: string;
  declare generalEventPlanDocId: string;
  declare fkLocationId: string;
  declare numberRegions: number;
  declare eventVenueSpace: string;
  declare amountOfRentedSpace: string;
  declare fkLocationCategoryId: string;
  declare halls: any[];
  declare neighborhood: string;
  declare street: string;
  declare locationDescription: string;
  declare municipalLicenseDocId: string;
  declare eventLayoutDocId: string;
  declare locationLink: string;
  declare isLocationCategoryPermenant: boolean;

  buildForm() {
    const {
      siteClassification,
      fkRegionId,
      fkCityId,
      workplanDocId,
      productOwnershipDocId,
      bokkEventLocationDocId,
      generalEventPlanDocId,
      fkLocationId,
      numberRegions,
      eventVenueSpace,
      amountOfRentedSpace,
      fkLocationCategoryId,
      halls,
      neighborhood,
      street,
      locationDescription,
      municipalLicenseDocId,
      eventLayoutDocId,
      locationLink,
      isLocationCategoryPermenant,
    } = this;

    return {
      fkRegionId: [fkRegionId, [Validators.required]],
      fkCityId: [fkCityId, [Validators.required]],
      workplanDocId: [workplanDocId, [Validators.required]],
      productOwnershipDocId: [productOwnershipDocId, [Validators.required]],
      bokkEventLocationDocId: [bokkEventLocationDocId, [Validators.required]],
      generalEventPlanDocId: [generalEventPlanDocId, [Validators.required]],
      fkLocationId: [fkLocationId, [Validators.required]],
      numberRegions: [
        numberRegions,
        [ Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)],
      ],
      eventVenueSpace: [eventVenueSpace],
      amountOfRentedSpace: [
        amountOfRentedSpace,
        [
          CustomValidators.pattern('MIN_NUM_1_9'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
        ],
      ],
      fkLocationCategoryId: [fkLocationCategoryId, [Validators.required]],
      halls: [halls, []],
      neighborhood: [
        neighborhood,
        [
          Validators.required,
          // notBlank: whitespace only shows "required" instead of being accepted
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      street: [
        street,
        [
          Validators.required,
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      locationDescription: [
        locationDescription,
        [
          Validators.required,
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.DESC),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      municipalLicenseDocId: [municipalLicenseDocId, [Validators.required]],
      eventLayoutDocId: [eventLayoutDocId, [Validators.required]],
      // whitespace only shows "required", other non-link text shows "invalid link"
      locationLink: [locationLink, [Validators.required, notBlankUrl()]],
      isLocationCategoryPermenant: [
        isLocationCategoryPermenant ? isLocationCategoryPermenant : true,
      ],
    };
  }
}
