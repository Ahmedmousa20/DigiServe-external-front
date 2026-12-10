import { CALENDAR_DOC_TYPE_ENUM } from '@core/enums/calendar-doc-type-enum';

/**
 * Mirrors the backend `ServicesCalenderDocModel`. The documents travel with the
 * create request, on `meetingRequestApprovalModel.calenderDocs` (meetings) or
 * `termsAndConditionsAgreement.calenderDocs` (exhibitions).
 */
export interface ServicesCalendarDoc {
  docId: string;
  docType: CALENDAR_DOC_TYPE_ENUM;
}

/**
 * The declaration ("I have read and agree to these terms") the applicant has
 * to accept in the declarations tab before a calendar submission is accepted.
 * Mirrors the backend `CalenderDeclaration`, which travels next to
 * `calenderDocs`.
 */
export interface ServicesCalendarDeclarations {
  calenderDeclaration: boolean;
}

/**
 * Result emitted by `AddEventToCalendarModalComponent` when the user saves.
 * Saving is only possible with the declaration accepted.
 */
export interface CalendarAttachmentsResult extends ServicesCalendarDeclarations {
  docs: ServicesCalendarDoc[];
}

/**
 * Body of `POST /ApplicationInboxRequest/calender`. `fkRequestId` may be left
 * out: the backend resolves it from the request number.
 */
export interface CreateServicesCalendarRequest extends ServicesCalendarDeclarations {
  fkRequestId?: number | null;
  requestNumber: string;
  docs: ServicesCalendarDoc[];
}

/**
 * The calendar half of a request preview, as returned by every
 * `GET .../details/{requestNumber}` endpoint.
 */
export interface ServicesCalendarRequestSource {
  requestNumber?: string | null;
  /** Inbox row of the request; its `id` is the `fkRequestId` of the calendar */
  applicationInbox?: { id?: number | null; fkStatusId?: number | null } | null;
  fkStatusId?: number | null;
  /** True when the request already has rows in `Services.ServicesCalender` */
  hasCalenderRequest?: boolean | null;
  calenderDocs?: ServicesCalendarDoc[] | null;
  calenderDeclaration?: boolean | null;
}
