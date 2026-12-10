import { APPLICATION_STATUS_ENUM } from '@core/enums/application_status_enum';

/**
 * Statuses in which the applicant may add the event to the portal calendar or
 * remove it from there, from the calendar tab of the request details page.
 *
 * A request held in a temporary location gets its fees paid before the civil
 * defense files are attached, so it goes through the civil defense statuses
 * (files pending, awaiting preview, correction) instead of going straight to
 * LicenseIssued; the calendar must stay usable the whole time.
 */
export const CALENDAR_EDITABLE_STATUSES: readonly number[] = [
  APPLICATION_STATUS_ENUM.LicenseIssued,
  APPLICATION_STATUS_ENUM.PendingCivilDefenseRequirements,
  APPLICATION_STATUS_ENUM.AwaitingForPreviewCivilDefens,
  APPLICATION_STATUS_ENUM.PendingCivilDefenseCorrection,
];

export function isCalendarEditableStatus(statusId: number | null | undefined): boolean {
  return statusId != null && CALENDAR_EDITABLE_STATUSES.includes(statusId);
}
