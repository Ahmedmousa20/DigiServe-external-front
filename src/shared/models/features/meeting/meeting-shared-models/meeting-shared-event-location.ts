import { Validators, FormGroup } from '@angular/forms';
import {
  notZeroValidator,
  positiveNumberValidator,
  cityBelongsToRegionValidator,
  locationBelongsToCityValidator,
  hallsBelongToLocationValidator,
  conditionalHallsValidator,
  eventVenueAreaValidator,
  eventVenueCapacityValidator,
} from '@shared/validators';
import { InterceptModel } from 'cast-response';
import { RequiredWithTrim } from '@core/app-configs/required-with-tirm';

export class SharedMeetingEventLocation {
  // meetingHostPlaceModel
  declare fkRegionId: number;
  declare fkCityId: number;
  declare fkLocationCategoryId: number;
  declare fkLocationId: number;
  declare numberRegions: number;
  declare amountOfRentedArea: number;
  declare hallIds: any[];


  // will be deleted in send request
  declare eventVenueSpace?: number;

  buildForm() {
    const {
      fkRegionId,
      fkCityId,
      fkLocationCategoryId,
      fkLocationId,
      numberRegions,
      amountOfRentedArea,
      hallIds,
      eventVenueSpace,
    } = this;

    const formConfig = {
      // Backend field names (exact match with JSON) - with comprehensive validation
      fkRegionId: [fkRegionId || null, [Validators.required, notZeroValidator()]],
      fkCityId: [fkCityId || null, [Validators.required, notZeroValidator()]],
      fkLocationCategoryId: [
        fkLocationCategoryId || null,
        [Validators.required, notZeroValidator()],
      ],
      fkLocationId: [fkLocationId || null, [Validators.required, notZeroValidator()]],
      numberRegions: [numberRegions || null, [Validators.required, positiveNumberValidator()]],
      // RequiredWithTrim: a value made only of spaces is empty (the number check skips blank values)
      amountOfRentedArea: [amountOfRentedArea || null, [RequiredWithTrim, positiveNumberValidator()]],
      hallIds: [hallIds],
      eventVenueSpace: [eventVenueSpace],
    };

    return formConfig;
  }
}
