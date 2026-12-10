import { FormGroup } from '@angular/forms';
import {
  isSameHalls,
  isSameValue,
} from '@shared/utils/modification-change-compare.util';
import { isMeetingScheduleChanged } from '@shared/utils/meeting-modification-changes.util';

// Modification step 1 of the meetings: compares the form with the licensed meeting.
// `original` uses the form's own keys: either the request's meetingDate + meetingHostPlaceModel,
// or meetingRequestDetails (which has no halls, and no end date for lectures).

/** True when the start/end date or the start/end time differ from the licensed meeting. */
export function isMeetingDateChanged(form: FormGroup, original: any): boolean {
  return isMeetingScheduleChanged(form, original);
}

/** True when any place field the user can edit differs from the licensed meeting. */
export function isMeetingPlaceChanged(form: FormGroup, original: any): boolean {
  const value = form.getRawValue();
  return !(
    isSameValue(value.fkRegionId, original?.fkRegionId) &&
    isSameValue(value.fkCityId, original?.fkCityId) &&
    isSameValue(value.fkLocationCategoryId, original?.fkLocationCategoryId) &&
    isSameValue(value.fkLocationId, original?.fkLocationId) &&
    isSameValue(value.numberRegions, original?.numberRegions) &&
    isSameValue(value.amountOfRentedArea, original?.amountOfRentedArea) &&
    isSameHalls(value.hallIds, original?.hallIds)
  );
}
