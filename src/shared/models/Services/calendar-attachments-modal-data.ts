import {
  ServicesCalendarDeclarations,
  ServicesCalendarDoc,
} from '@shared/models/Services/services-calendar';

/**
 * Dialog data of `AddEventToCalendarModalComponent`.
 *
 * Opening the modal with `docs` starts it on the documents already stored
 * against a request.
 *
 * `mode` says what may be done with them: `view` (the default) shows them
 * read-only, while `edit` - what the summary step's link opens - gives back
 * the same tab-by-tab flow as adding, only starting from what is already
 * there, so the poster, images and video can be replaced.
 */
export interface CalendarAttachmentsModalData extends Partial<ServicesCalendarDeclarations> {
  docs?: ServicesCalendarDoc[];
  mode?: 'view' | 'edit';
}
