import { CALENDAR_DOC_TYPE_ENUM } from '@core/enums/calendar-doc-type-enum';

/** The asset groups `AddEventToCalendarModalComponent` splits its tabs into */
export type CalendarAssetTab = 'video' | 'images' | 'poster';

/** How the shared uploader of one calendar asset tab is set up */
export interface CalendarUploadConfig {
  /**
   * single  -> shared uploader "File Upload / Single" variant (label + helper text + browse button)
   * multiple-> shared uploader "File Upload / Multiple" variant (drop zone + files list)
   */
  variant: 'single' | 'multiple';
  /** Label shown above the uploader (single variant only) */
  label: string;
  /** Title rendered inside the drop zone (multiple variant only) */
  dropZoneTitle?: string;
  /** Helper text, one sentence per line */
  helperText: string;
  acceptedFileTypes: string[];
  maxFileSize: number;
  maxFileCount: number;
  /** Backend `CalenderDocType` every file of this tab is tagged with */
  docType: CALENDAR_DOC_TYPE_ENUM;
}
