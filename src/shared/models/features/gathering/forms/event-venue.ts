import { eventVenueInterceptor } from '@core/interceptors/model-interceptors/gathering/forms/event-venue.interceptor';
import { Validators, FormGroup } from '@angular/forms';
import { notZeroValidator, positiveNumberValidator, cityBelongsToRegionValidator, locationBelongsToCityValidator, hallsBelongToLocationValidator, conditionalHallsValidator, eventVenueAreaValidator, eventVenueCapacityValidator } from '@shared/validators';
import { InterceptModel } from 'cast-response';


const { send, receive } = new eventVenueInterceptor();

@InterceptModel({ send, receive })
export class EventVenue {
  // meetingHostPlaceModel
  declare fkRegionId: number;
  declare fkCityId: number;
  declare fkLocationCategoryId: number;
  declare fkLocationId: number;
  declare numberRegions: number;
  declare amountOfRentedArea: number;
  declare hallIds: number[];

  buildForm() {
    const {
      fkRegionId,
      fkCityId,
      fkLocationCategoryId,
      fkLocationId,
      numberRegions,
      amountOfRentedArea,
      hallIds,
    } = this;

    const formConfig = {
      // Backend field names (exact match with JSON) - with comprehensive validation
      fkRegionId: [
        fkRegionId || null, 
        [Validators.required, notZeroValidator()]
      ],
      fkCityId: [
        fkCityId || null, 
        [Validators.required, notZeroValidator()]
      ],
      fkLocationCategoryId: [
        fkLocationCategoryId || null, 
        [Validators.required, notZeroValidator()]
      ],
      fkLocationId: [
        fkLocationId || null, 
        [Validators.required, notZeroValidator()]
      ],
      numberRegions: [
        numberRegions || null, 
        [Validators.required, positiveNumberValidator()]
      ],
      amountOfRentedArea: [
        amountOfRentedArea || null, 
        [Validators.required, positiveNumberValidator()]
      ],
      hallIds: [
        hallIds || [], 
        // Note: hallIds validation is handled at form level through conditionalHallsValidator
        []
      ],
    };

    return {
      formConfig,
      // Form-level validators for cross-field validation and business rules
      formValidators: [
        cityBelongsToRegionValidator(),
        locationBelongsToCityValidator(),
        hallsBelongToLocationValidator(),
        conditionalHallsValidator(),
        eventVenueAreaValidator(),
        eventVenueCapacityValidator()
      ]
    };
  }

  /**
   * Static method to create a FormGroup with all validators applied
   */
  static createFormGroup(fb: any, eventVenue: EventVenue = new EventVenue()): FormGroup {
    const { formConfig, formValidators } = eventVenue.buildForm();
    
    const formGroup = fb.group(formConfig, {
      validators: formValidators
    });

    return formGroup;
  }
}
