import { Observable, catchError, map, of } from 'rxjs';

/** Shown in the request summary for anything the user has not filled in yet. */
export const SUMMARY_EMPTY_VALUE = '-';

/** True when a summary value was filled in (not null/undefined, not a blank string, not an empty list). */
export function hasSummaryValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/** The value itself, or `SUMMARY_EMPTY_VALUE` when it was not filled in. */
export function summaryValue<T>(value: T): T | string {
  return hasSummaryValue(value) ? value : SUMMARY_EMPTY_VALUE;
}

/** Total attendees, or `SUMMARY_EMPTY_VALUE` when neither number was filled in. */
export function summaryTotalAttendees(attendance: any): number | string {
  const local = attendance?.localAttendeesNumber;
  const international = attendance?.internationalAttendeesNumber;
  if (!hasSummaryValue(local) && !hasSummaryValue(international)) return SUMMARY_EMPTY_VALUE;
  return (Number(local) || 0) + (Number(international) || 0);
}

/** The service fee depends on the attendance numbers (local vs international event). */
export function hasSummaryFeeData(attendance: any): boolean {
  return (
    hasSummaryValue(attendance?.localAttendeesNumber) ||
    hasSummaryValue(attendance?.internationalAttendeesNumber)
  );
}

/**
 * City of THIS request. The placement step saves the chosen city in localStorage, but that entry is
 * never cleared, so it can belong to an earlier request. It is only used when its id matches the
 * request's `fkCityId`; otherwise the name is looked up from the region's cities.
 */
export function resolveSummaryCity(
  place: any,
  storedCity: any,
  getCitiesByRegion: (regionId: number) => Observable<any[]>
): Observable<any | undefined> {
  const cityId = place?.fkCityId;
  if (!hasSummaryValue(cityId)) return of(undefined);
  if (storedCity?.id != null && storedCity.id == cityId) return of(storedCity);

  const regionId = place?.fkRegionId;
  if (!hasSummaryValue(regionId)) return of(undefined);
  return getCitiesByRegion(Number(regionId)).pipe(
    map((cities) => (cities ?? []).find((c) => c?.id == cityId)),
    catchError(() => of(undefined))
  );
}

/**
 * Venue (permanent location) of THIS request; same localStorage caveat as `resolveSummaryCity`.
 * Only shown when the request has a selected location id.
 */
export function resolveSummaryLocation(
  place: any,
  storedLocation: any,
  getLocationsByCity: (cityId: number) => Observable<any[]>
): Observable<any | undefined> {
  const locationId = place?.fkLocationId;
  if (!hasSummaryValue(locationId) || place?.isLocationCategoryPermenant === false) return of(undefined);
  if (storedLocation?.id != null && storedLocation.id == locationId) return of(storedLocation);

  const cityId = place?.fkCityId;
  if (!hasSummaryValue(cityId)) return of(undefined);
  return getLocationsByCity(Number(cityId)).pipe(
    map((locations) => (locations ?? []).find((l) => l?.id == locationId)),
    catchError(() => of(undefined))
  );
}
