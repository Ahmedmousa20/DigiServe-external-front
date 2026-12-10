import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  inject,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { CALENDAR_DOC_TYPE_ENUM } from '@core/enums/calendar-doc-type-enum';
import { AlertService } from '@core/services/shared/alert.service';
import { ConfirmationService } from '@core/services/shared/confirmation.service';
import { LazyTranslateService } from '@core/services/shared/lazy-translate.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { FileStatus, FileUploadItem } from '@shared/file-upload/models/file-upload.models';
import { FileUploadService } from '@shared/file-upload/services/file-upload.service';
import {
  ServicesCalendarDoc,
  ServicesCalendarRequestSource,
} from '@shared/models/Services/services-calendar';
import { ServicesCalendarService } from '@shared/services/services-calendar.service';
import { AccordionModule } from 'primeng/accordion';

/** The three asset groups a calendar submission is made of */
export type CalendarAssetSection = 'poster' | 'images' | 'video';

interface CalendarSectionConfig {
  multiple: boolean;
  acceptedFileTypes: string[];
  acceptedFormats: string;
  maxFileSize: number;
  maxFileCount: number;
  /** Backend `CalenderDocType` every file of this section is tagged with */
  docType: CALENDAR_DOC_TYPE_ENUM;
}

/**
 * The "العرض على التقويم" tab of a summit or exhibition request preview.
 *
 * It is the page-level twin of `AddEventToCalendarModalComponent`: the same
 * three asset groups under the same rules - a poster is mandatory (728×244 is
 * recommended, not enforced), images are at most four (270×270 recommended), the video is
 * an mp4 of up to 50MB -
 * but it works against a request that already exists rather than against a form
 * still being filled in.
 *
 * A request either has a calendar submission or it has none. With one, the tab
 * is read-only: the checkbox is ticked and disabled, the stored documents are
 * shown and the only action left is removing them. Without one, the applicant
 * ticks the box, uploads the assets and submits.
 *
 * Either way the tab can only be changed while the host marks it `editable`,
 * which the details pages do for the statuses in CALENDAR_EDITABLE_STATUSES
 * (license issued, or paid and in a civil defense status). Any other
 * status shows the tab read-only.
 */
@Component({
  selector: 'app-calendar-display-tab',
  imports: [TranslateModule, AccordionModule, FileUploadComponent, NgTemplateOutlet],
  templateUrl: './calendar-display-tab.component.html',
  styleUrl: './calendar-display-tab.component.scss',
})
export class CalendarDisplayTabComponent implements OnDestroy {
  //#region injects
  private dialog = inject(MatDialog);
  private alertService = inject(AlertService);
  private confirmationService = inject(ConfirmationService);
  private translate = inject(TranslateService);
  private fileUploadService = inject(FileUploadService);
  private servicesCalendarService = inject(ServicesCalendarService);
  //#endregion

  /**
   * The previewed request. Its `hasCalenderRequest` / `calenderDocs` decide
   * whether the tab opens read-only, and its request number addresses every
   * call this tab makes.
   */
  @Input() set request(value: ServicesCalendarRequestSource | null | undefined) {
    this.requestSource = value ?? null;
    this.setStoredDocs(value?.calenderDocs ?? []);
    this.hasCalendarRequest = (value?.hasCalenderRequest ?? false) || this.storedDocs.length > 0;
    this.enabled = this.hasCalendarRequest;
    // A stored submission was necessarily made with the declarations accepted.
    this.declarationsAccepted = value?.calenderDeclaration ?? this.hasCalendarRequest;
  }

  /**
   * Whether the submission may still be changed. The host decides from the
   * status of the request (see CALENDAR_EDITABLE_STATUSES); otherwise the tab
   * is read-only.
   */
  @Input() editable = true;

  /** Emitted after a submission is stored or removed, so the host can react */
  @Output() calendarRequestChanged = new EventEmitter<boolean>();

  /**
   * The read-only uploaders are fed the stored documents the moment they are
   * rendered - on first paint and again after a submission, when the tab
   * switches from the editable uploaders to these. Going through
   * `loadExistingFiles` is the same route `AddEventToCalendarModalComponent`
   * takes in view mode.
   */
  @ViewChild('storedPosterUpload') private set storedPosterUpload(
    uploader: FileUploadComponent | undefined
  ) {
    if (uploader && this.storedPosterId) uploader.loadExistingFiles([this.storedPosterId]);
  }

  @ViewChild('storedImagesUpload') private set storedImagesUpload(
    uploader: FileUploadComponent | undefined
  ) {
    if (uploader && this.storedImageIds.length) uploader.loadExistingFiles(this.storedImageIds);
  }

  @ViewChild('storedVideoUpload') private set storedVideoUpload(
    uploader: FileUploadComponent | undefined
  ) {
    if (uploader && this.storedVideoId) uploader.loadExistingFiles([this.storedVideoId]);
  }

  readonly sections: CalendarAssetSection[] = ['poster', 'images', 'video'];

  readonly sectionConfig: Record<CalendarAssetSection, CalendarSectionConfig> = {
    poster: {
      multiple: false,
      acceptedFileTypes: ['.jpg', '.png'],
      acceptedFormats: '.jpg, .png',
      maxFileSize: 5242880, // 5MB
      maxFileCount: 1,
      docType: CALENDAR_DOC_TYPE_ENUM.POSTER,
    },
    images: {
      multiple: true,
      acceptedFileTypes: ['.jpg', '.png'],
      acceptedFormats: '.jpg, .png',
      maxFileSize: 2097152, // 2MB
      maxFileCount: 4,
      docType: CALENDAR_DOC_TYPE_ENUM.IMAGES,
    },
    video: {
      multiple: false,
      acceptedFileTypes: ['.mp4'],
      acceptedFormats: '.mp4',
      maxFileSize: 52428800, // 50MB
      maxFileCount: 1,
      docType: CALENDAR_DOC_TYPE_ENUM.VIDEO,
    },
  };

  expandedSections: (CalendarAssetSection | 'declarations')[] = [
    'poster',
    'images',
    'video',
    'declarations',
  ];

  enabled = false;

  /** The request already has rows in `Services.ServicesCalender` */
  hasCalendarRequest = false;

  /** A submit or a removal is in flight */
  submitting = false;

  posterFiles: FileUploadItem[] = [];
  imageFiles: FileUploadItem[] = [];
  videoFiles: FileUploadItem[] = [];

  /** Poster validation message, shown under the poster uploader */
  posterErrorMessage: string | null = null;

  /**
   * The single "I have read and accept these terms" checkbox of the
   * declarations section, same as `AddEventToCalendarModalComponent` (backend
   * `CalenderDeclaration`); nothing can be submitted until it is ticked.
   */
  declarationsAccepted = false;

  /** Terms paragraphs shown in the declarations section, one per item */
  readonly declarationTerms: string[] = [
    this.translate.instant('CALENDAR_MODAL.DECLARATIONS.TERMS'),
  ].flat();

  private requestSource: ServicesCalendarRequestSource | null = null;
  private storedDocs: ServicesCalendarDoc[] = [];

  constructor() {
    inject(LazyTranslateService).load('file-upload');
  }

  /**
   * Files picked here reach the server the moment they are chosen, so leaving
   * the tab without submitting has to delete them again - otherwise they stay
   * on the file server with nothing pointing at them. Stored documents belong
   * to the request and are never touched.
   */
  ngOnDestroy(): void {
    if (!this.hasCalendarRequest) this.discardUploads();
  }

  //#region template state
  get requestNumber(): string {
    return this.requestSource?.requestNumber ?? '';
  }

  /**
   * Whether the tab only shows what is stored, without letting it change:
   * either because a submission exists or because the host disallows editing.
   */
  get isReadonly(): boolean {
    return !this.editable || this.hasCalendarRequest;
  }

  /** "طلب إظهار الفعالية على التقويم" - offered while nothing is stored */
  get canSubmit(): boolean {
    return this.editable && !this.hasCalendarRequest && !this.submitting;
  }

  /** Disable the host submit button while a calendar change is in flight. */
  get submitBlocked(): boolean {
    return this.submitting;
  }

  /** "إزالة الفعالية من التقويم" - offered once a submission is stored */
  get canRemove(): boolean {
    return this.editable && this.hasCalendarRequest && !this.submitting;
  }

  /**
   * Attachment ids of the stored documents, per section, as the read-only
   * uploaders expect them: a plain string for the single-file poster and video
   * uploaders, an array for the images one.
   *
   * Resolved once per change of the stored documents rather than on every
   * change-detection pass, so the uploaders are only ever loaded once.
   */
  storedPosterId: string | null = null;
  storedImageIds: string[] = [];
  storedVideoId: string | null = null;

  filesOf(section: CalendarAssetSection): FileUploadItem[] {
    if (section === 'poster') return this.posterFiles;
    if (section === 'images') return this.imageFiles;
    return this.videoFiles;
  }
  //#endregion

  //#region uploader events
  /**
   * The checkbox is the whole switch: unticking it throws away everything that
   * was picked, files already on the server included.
   */
  onEnabledChange(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) return;

    this.discardUploads();
    this.posterFiles = [];
    this.imageFiles = [];
    this.videoFiles = [];
    this.posterErrorMessage = null;
    this.declarationsAccepted = false;
  }

  onFilesChange(section: CalendarAssetSection, files: FileUploadItem[]): void {
    const previousCount = this.filesOf(section).length;

    if (section === 'poster') this.posterFiles = files;
    else if (section === 'images') this.imageFiles = files;
    else this.videoFiles = files;

    // The uploader re-emits this on every change detection pass, so only a
    // fresh pick may clear the message.
    if (section === 'poster' && files.length > previousCount) this.posterErrorMessage = null;
  }

  //#endregion

  //#region actions
  /**
   * "طلب إظهار الفعالية على التقويم": stores what was uploaded against the
   * request and turns the tab read-only.
   */
  requestShowOnCalendar(): void {
    if (!this.canSubmit) return;

    // The poster section is only rendered while the box is ticked, so a message
    // placed there would stay hidden until the applicant ticks it and then show
    // up out of context. Say it in a popup the moment the button is clicked.
    if (!this.enabled) {
      this.alertService.showErrorMessage({ messages: ['CALENDAR_DISPLAY.NOT_ENABLED'] });
      return;
    }

    const error = this.validate();
    if (error) {
      if (!this.expandedSections.includes('poster')) {
        this.expandedSections = [...this.expandedSections, 'poster'];
      }
      this.posterErrorMessage = error;
      return;
    }

    this.posterErrorMessage = null;

    if (!this.declarationsAccepted) {
      // The checkbox now sits in a collapsible section: open it so the
      // applicant can see what the alert is pointing at.
      if (!this.expandedSections.includes('declarations')) {
        this.expandedSections = [...this.expandedSections, 'declarations'];
      }
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'CALENDAR_DISPLAY.DECLARATIONS_REQUIRED',
        },
      });
      return;
    }

    this.submitting = true;

    const docs = this.collectDocs();

    this.servicesCalendarService
      .create({
        fkRequestId: this.requestSource?.applicationInbox?.id ?? null,
        requestNumber: this.requestNumber,
        docs,
        calenderDeclaration: this.declarationsAccepted,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          // The uploads now belong to the request, so ngOnDestroy must not
          // delete them any more.
          this.setStoredDocs(docs);
          this.hasCalendarRequest = true;
          this.enabled = true;
          this.calendarRequestChanged.emit(true);
          // Icon and message only: the alert reports the outcome and closes
          // itself, so there is nothing to confirm.
          this.alertService.showSuccessMessage({
            messages: ['CALENDAR_DISPLAY.REQUEST_SUBMITTED'],
            hideButton: true,
          });
        },
        error: () => {
          this.submitting = false;
          this.alertService.showErrorMessage({ messages: ['CALENDAR_DISPLAY.REQUEST_FAILED'] });
        },
      });
  }

  /**
   * "إزالة الفعالية من التقويم": asks first, then drops the stored rows and the
   * files behind them, leaving the tab ready for a new submission.
   */
  removeFromCalendar(): void {
    if (!this.canRemove) return;

    this.confirmationService
      .open({
        messages: ['CALENDAR_DISPLAY.REMOVE_CONFIRMATION'],
        confirmText: 'COMMON.OK',
        cancelText: 'COMMON.CANCEL',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === DIALOG_ENUM.OK) this.deleteStoredCalendar();
      });
  }
  //#endregion

  //#region internals
  /** Keeps the per-section ids the read-only uploaders bind to in step with `storedDocs` */
  private setStoredDocs(docs: ServicesCalendarDoc[]): void {
    this.storedDocs = docs;

    const idsOf = (section: CalendarAssetSection) =>
      docs
        .filter((doc) => doc.docType === this.sectionConfig[section].docType)
        .map((doc) => doc.docId);

    this.storedPosterId = idsOf('poster')[0] ?? null;
    this.storedImageIds = idsOf('images');
    this.storedVideoId = idsOf('video')[0] ?? null;
  }

  private deleteStoredCalendar(): void {
    this.submitting = true;

    this.servicesCalendarService.deleteByRequestNumber(this.requestNumber).subscribe({
      next: () => {
        this.submitting = false;
        this.setStoredDocs([]);
        this.hasCalendarRequest = false;
        this.enabled = false;
        this.declarationsAccepted = false;
        this.posterFiles = [];
        this.imageFiles = [];
        this.videoFiles = [];
        this.calendarRequestChanged.emit(false);
        this.alertService.showSuccessMessage({
          messages: ['CALENDAR_DISPLAY.REMOVED'],
          hideButton: true,
        });
      },
      error: () => {
        this.submitting = false;
        this.alertService.showErrorMessage({ messages: ['CALENDAR_DISPLAY.REMOVE_FAILED'] });
      },
    });
  }

  /**
   * The poster is the only mandatory asset; images and video are optional.
   * Every other rule (type/size/count) is enforced by the shared uploader the
   * moment a file is picked, so this is the only condition left before
   * submitting. The poster and image dimensions are only recommendations.
   */
  private validate(): string | null {
    if (this.uploadedFilesOf('poster').length > 0) return null;

    return this.translate.instant(
      this.posterFiles.length
        ? 'CALENDAR_DISPLAY.POSTER_UPLOADING'
        : 'CALENDAR_DISPLAY.POSTER_REQUIRED'
    );
  }

  /** Files of a section that finished uploading and got an attachment id back */
  private uploadedFilesOf(section: CalendarAssetSection): FileUploadItem[] {
    return this.filesOf(section).filter(
      (file) => file.status === FileStatus.SUCCESS && !!file.attachmentId
    );
  }

  /** Flattens every section into the `docs` list expected by the backend */
  private collectDocs(): ServicesCalendarDoc[] {
    return this.sections.flatMap((section) =>
      this.uploadedFilesOf(section).map((file) => ({
        docId: file.attachmentId as string,
        docType: this.sectionConfig[section].docType,
      }))
    );
  }

  /** Deletes every file uploaded here that was never stored on the request */
  private discardUploads(): void {
    for (const section of this.sections) {
      for (const file of this.uploadedFilesOf(section)) {
        this.fileUploadService.remove(file.attachmentId as string).subscribe({
          error: (error) => console.error('Discarding a calendar attachment failed', error),
        });
      }
    }
  }
  //#endregion
}
