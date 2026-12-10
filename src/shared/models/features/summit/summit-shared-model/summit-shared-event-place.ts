import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';
import { notBlankUrl } from '@shared/validators/not-blank-url.validator';
import { notBlank } from '@shared/validators/not-blank.validator';

export class SharedSummitEventPlace {
  // Group 5: event-location
  declare siteClassification: string;
  declare fkRegionId: string;
  declare fkCityId: string;
  declare workplanDocId: string;
  // declare productOwnershipDocId: string;
  declare bokkEventLocationDocId: string;
  declare generalEventPlanDocId: string;
  declare fkLocationId: string;
  declare numberRegions: number;
  declare eventVenueSpace: string;
  declare amountOfRentedSpace: any;
  declare fkLocationCategoryId: string;
  declare halls: any[];
  // non permanent (temporary) location details
  declare neighborhood: string;
  declare street: string;
  declare locationDescription: string;
  declare locationLink: string;
  declare municipalLicenseDocId: string;
  declare eventLayoutDocId: string;
  declare siteOwnerApprovalDocId: string;
  declare isLocationCategoryPermenant: boolean;

  buildForm() {
    const {
      siteClassification,
      fkRegionId,
      fkCityId,
      workplanDocId,
      // productOwnershipDocId,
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
      locationLink,
      municipalLicenseDocId,
      eventLayoutDocId,
      siteOwnerApprovalDocId,
      isLocationCategoryPermenant,
    } = this;

    return {
      fkRegionId: [fkRegionId, []],
      fkCityId: [fkCityId, []],
      // business plan is shown for both permanent and temporary locations in the new request place step
      // (the modification flow does not render it and removes this validator in its request-data step)
      workplanDocId: [workplanDocId, [Validators.required]],
      // productOwnershipDocId: [productOwnershipDocId, [ ]],
      bokkEventLocationDocId: [bokkEventLocationDocId, [Validators.required]],
      generalEventPlanDocId: [generalEventPlanDocId, [Validators.required]],
      fkLocationId: [fkLocationId, []],
      // required for a permanent location only, the place step toggles it with the category
      numberRegions: [numberRegions, [Validators.max(CustomValidators.defaultLengths.MAX_DIGITS)]],
      eventVenueSpace: [eventVenueSpace],
      amountOfRentedSpace: [
        amountOfRentedSpace,
        [
          CustomValidators.pattern('MIN_NUM_1_9'),
          Validators.max(CustomValidators.defaultLengths.MAX_DIGITS),
        ],
      ],
      fkLocationCategoryId: [fkLocationCategoryId, []],
      halls: [halls, []],
      // required is toggled by the place step based on the selected location category
      // notBlank: whitespace only shows "required" instead of being accepted
      neighborhood: [
        neighborhood,
        [
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      street: [
        street,
        [
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.ARABIC_NAME_MAX),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      locationDescription: [
        locationDescription,
        [
          notBlank(
            Validators.maxLength(CustomValidators.defaultLengths.DESC),
            Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH)
          ),
        ],
      ],
      // whitespace only shows "required", other non-link text shows "invalid link"
      locationLink: [locationLink, [notBlankUrl()]],
      municipalLicenseDocId: [municipalLicenseDocId, []],
      eventLayoutDocId: [eventLayoutDocId, []],
      siteOwnerApprovalDocId: [siteOwnerApprovalDocId, []],
      isLocationCategoryPermenant: [
        isLocationCategoryPermenant ? isLocationCategoryPermenant : true,
      ],
    };
  }
}
