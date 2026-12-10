import { FormGroup } from '@angular/forms';
import {
  isSameDay,
  isSameDayRanges,
  isSameFlag,
  isSameHalls,
  isSameTime,
  isSameValue,
} from './modification-change-compare.util';

// Modification step 1 of the exhibitions and summits: compares the form with the licensed event,
// the "<service>Details" object returned with the request (same field names in every service).

/** True when the start/end date, the start/end time or the separate days differ from the licensed event. */
export function isEventDateChanged(form: FormGroup, original: any): boolean {
  const value = form.getRawValue();

  // consumptive exhibitions can be held on separate days, listed in consumptiveDates
  if ('isEventHeldOnSeparateDays' in value) {
    if (!isSameFlag(value.isEventHeldOnSeparateDays, original?.isEventHeldOnSeparateDays ?? false)) {
      return true;
    }
    if (value.isEventHeldOnSeparateDays) {
      return (
        !isSameDayRanges(value.consumptiveDates, original?.consumptiveDates) ||
        !isSameTime(value.timeFrom, original?.timeFrom) ||
        !isSameTime(value.timeTo, original?.timeTo)
      );
    }
  }

  return !(
    isSameDay(value.issueDateGregorian, original?.issueDateGregorian) &&
    isSameDay(value.dueDateGregorian, original?.dueDateGregorian) &&
    isSameTime(value.timeFrom, original?.timeFrom) &&
    isSameTime(value.timeTo, original?.timeTo)
  );
}

/** True when any place field the user can edit differs from the licensed event. */
export function isEventPlaceChanged(form: FormGroup, original: any): boolean {
  const value = form.getRawValue();

  const sameArea =
    isSameFlag(value.isLocationCategoryPermenant, original?.isLocationCategoryPermenant) &&
    isSameValue(value.fkRegionId, original?.fkRegionId) &&
    isSameValue(value.fkCityId, original?.fkCityId);
  if (!sameArea) return true;

  if (value.isLocationCategoryPermenant) {
    return !(
      isSameValue(value.fkLocationId, original?.locationId) &&
      isSameValue(value.numberRegions, original?.numberRegions) &&
      isSameValue(value.amountOfRentedSpace, original?.amountOfRentedSpace) &&
      isSameHalls(value.halls, original?.halls)
    );
  }

  return !(
    isSameValue(value.neighborhood, original?.neighborhood) &&
    isSameValue(value.street, original?.street) &&
    isSameValue(value.locationDescription, original?.locationDescription) &&
    isSameValue(value.locationLink, original?.locationLink)
  );
}
