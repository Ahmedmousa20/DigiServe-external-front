/**
 * Mirrors the backend `core.Enum.Enum.CalenderDocType`.
 * Used by the "add event to portal calendar" modal to tag every uploaded
 * attachment before it is sent to `POST /ApplicationInboxRequest/calender`.
 */
export enum CALENDAR_DOC_TYPE_ENUM {
  POSTER = 1,
  IMAGES = 2,
  VIDEO = 3,
}
