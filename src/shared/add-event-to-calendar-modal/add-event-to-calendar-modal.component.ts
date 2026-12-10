import { NgClass, NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CALENDAR_DOC_TYPE_ENUM } from '@core/enums/calendar-doc-type-enum';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import {
  FileStatus,
  FileUploadItem,
} from '@shared/file-upload/models/file-upload.models';
import { FileUploadService } from '@shared/file-upload/services/file-upload.service';
import { CalendarAttachmentsModalData } from '@shared/models/Services/calendar-attachments-modal-data';
import {
  CalendarAssetTab,
  CalendarUploadConfig,
} from '@shared/models/Services/calendar-upload-config';
import {
  CalendarAttachmentsResult,
  ServicesCalendarDoc,
} from '@shared/models/Services/services-calendar';
import { TabsModule } from 'primeng/tabs';

/** The upload tabs plus the closing declarations tab */
type CalendarModalTab = CalendarAssetTab | 'declarations';

@Component({
  selector: 'app-add-event-to-calendar-modal',
  imports: [NgClass, NgTemplateOutlet, TabsModule, TranslateModule, FileUploadComponent],
  templateUrl: './add-event-to-calendar-modal.component.html',
  styleUrl: './add-event-to-calendar-modal.component.scss',
})
export class AddEventToCalendarModalComponent implements AfterViewInit {
  private dialog = inject(MatDialog);
  private dialogRef = inject(MatDialogRef<AddEventToCalendarModalComponent>);
  private data = inject<CalendarAttachmentsModalData | null>(MAT_DIALOG_DATA, { optional: true });
  private languageService = inject(LanguageService);
  private translate = inject(TranslateService);
  private fileUploadService = inject(FileUploadService);

  @ViewChild('posterUpload') private posterUpload?: FileUploadComponent;
  @ViewChild('imagesUpload') private imagesUpload?: FileUploadComponent;
  @ViewChild('videoUpload') private videoUpload?: FileUploadComponent;

  /** Documents the modal started on: the summary form's, rather than picked in this visit */
  private readonly initialDocs: ServicesCalendarDoc[] = this.data?.docs ?? [];

  /** Opened to look at documents already on the request, rather than to change them */
  readonly isViewMode = this.initialDocs.length > 0 && this.data?.mode !== 'edit';

  activeTab: CalendarModalTab = 'poster';

  /** Poster validation message, shown only under the poster tab's uploader */
  errorMessage: string | null = null;

  /**
   * The single "I have read and accept these terms" checkbox of the
   * declarations tab (backend `CalenderDeclaration`). Editing or viewing
   * existing documents starts from what the form holds; saving without it
   * shows the "declarations required" alert.
   */
  declarationsAccepted = !!this.data?.calenderDeclaration;

  /** Terms paragraphs shown in the declarations tab, one per item */
  readonly declarationTerms: string[] = [
    this.translate.instant('CALENDAR_MODAL.DECLARATIONS.TERMS'),
  ].flat();

  /** Tabs that hold an uploader, in display order */
  private readonly assetTabs: CalendarAssetTab[] = ['poster', 'images', 'video'];

  readonly tabs: { id: CalendarModalTab; label: string }[] = [
    { id: 'poster', label: this.translate.instant('CALENDAR_MODAL.TABS.POSTER') },
    { id: 'images', label: this.translate.instant('CALENDAR_MODAL.TABS.IMAGES') },
    { id: 'video', label: this.translate.instant('CALENDAR_MODAL.TABS.VIDEO') },
    { id: 'declarations', label: this.translate.instant('CALENDAR_MODAL.TABS.DECLARATIONS') },
  ];

  readonly uploadContent: Record<CalendarAssetTab, CalendarUploadConfig> = {
    poster: {
      variant: 'single',
      label: this.translate.instant('CALENDAR_MODAL.POSTER_LABEL'),
      helperText: this.translate.instant('CALENDAR_MODAL.POSTER_HELPER'),
      acceptedFileTypes: ['.jpg', '.png'],
      maxFileSize: 5242880, // 5MB
      maxFileCount: 1,
      docType: CALENDAR_DOC_TYPE_ENUM.POSTER,
    },
    images: {
      variant: 'multiple',
      label: '',
      dropZoneTitle: this.translate.instant('CALENDAR_MODAL.IMAGES_TITLE'),
      helperText: this.translate.instant('CALENDAR_MODAL.IMAGES_HELPER'),
      acceptedFileTypes: ['.jpg', '.png'],
      maxFileSize: 2097152, // 2MB
      maxFileCount: 4,
      docType: CALENDAR_DOC_TYPE_ENUM.IMAGES,
    },
    video: {
      variant: 'single',
      label: this.translate.instant('CALENDAR_MODAL.VIDEO_LABEL'),
      helperText: this.translate.instant('CALENDAR_MODAL.VIDEO_HELPER'),
      acceptedFileTypes: ['.mp4'],
      maxFileSize: 52428800, // 50MB
      maxFileCount: 1,
      docType: CALENDAR_DOC_TYPE_ENUM.VIDEO,
    },
  };

  /** Files held by the shared uploader of each tab */
  uploadedFiles: Record<CalendarAssetTab, FileUploadItem[]> = {
    poster: [],
    images: [],
    video: [],
  };

  constructor() {
    // The uploaders send every pick to the server right away, so anything that
    // closes the modal without saving (إلغاء, the X, ESC, the backdrop) has to
    // delete those files again instead of leaving them orphaned. Viewing the
    // documents of an existing request must never delete anything, though.
    this.dialogRef.beforeClosed().subscribe((result?: CalendarAttachmentsResult) => {
      if (!result && !this.isViewMode) this.discardUploads();
    });
  }

  ngAfterViewInit(): void {
    // Both modes start from the documents of the request; only `edit` lets the
    // uploaders change them afterwards.
    if (!this.initialDocs.length) return;

    const uploaders: Record<CalendarAssetTab, FileUploadComponent | undefined> = {
      poster: this.posterUpload,
      images: this.imagesUpload,
      video: this.videoUpload,
    };

    for (const tab of this.assetTabs) {
      const docIds = this.initialDocs
        .filter((doc) => doc.docType === this.uploadContent[tab].docType)
        .map((doc) => doc.docId);

      if (docIds.length) uploaders[tab]?.loadExistingFiles(docIds);
    }
  }

  /**
   * Whether the request being viewed has a document for this tab. Read from the
   * dialog data rather than the loaded files so the empty-state does not flash
   * while `loadExistingFiles` is still fetching.
   */
  hasDocsFor(tab: CalendarAssetTab): boolean {
    return this.initialDocs.some((doc) => doc.docType === this.uploadContent[tab].docType);
  }

  get isEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }

  onFilesChange(tab: CalendarAssetTab, files: FileUploadItem[]): void {
    const previousCount = this.uploadedFiles[tab].length;
    this.uploadedFiles[tab] = files;

    // The uploader re-emits this event on every change detection pass, so only
    // a fresh pick may clear the message.
    if (tab === 'poster' && files.length > previousCount) {
      this.errorMessage = null;
    }
  }

  close(): void {
    // No result -> the caller leaves the calendar checkbox unchecked and
    // `beforeClosed` deletes whatever was already uploaded.
    this.dialogRef.close();
  }

  save(): void {
    const error = this.validate();
    if (error) {
      this.activeTab = 'poster';
      this.errorMessage = error;
      return;
    }

    this.errorMessage = null;

    if (!this.declarationsAccepted) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'CALENDAR_DISPLAY.DECLARATIONS_REQUIRED',
        },
      });
      return;
    }

    const result: CalendarAttachmentsResult = {
      docs: this.collectDocs(),
      calenderDeclaration: this.declarationsAccepted,
    };
    this.dialogRef.close(result);
  }

  showPreviousTab(): void {
    const index = this.tabs.findIndex((tab) => tab.id === this.activeTab);
    this.activeTab = this.tabs[Math.max(0, index - 1)].id;
  }

  showNextTab(): void {
    const index = this.tabs.findIndex((tab) => tab.id === this.activeTab);
    this.activeTab = this.tabs[Math.min(this.tabs.length - 1, index + 1)].id;
  }

  /**
   * The poster is the only mandatory asset; images and video are optional.
   * Every other rule (4 images at most, mp4-only 50MB video) is enforced by the
   * shared uploader the moment a file is picked, before it is uploaded, so this
   * is the only condition left to check before saving. The poster and image
   * dimensions are only recommendations shown in the hints.
   */
  private validate(): string | null {
    if (this.getUploadedFiles('poster').length > 0) return null;

    return this.translate.instant(
      this.uploadedFiles.poster.length
        ? 'CALENDAR_MODAL.POSTER_UPLOADING'
        : 'CALENDAR_MODAL.POSTER_REQUIRED'
    );
  }

  /** Files of a tab that finished uploading and got an attachment id back */
  private getUploadedFiles(tab: CalendarAssetTab): FileUploadItem[] {
    return this.uploadedFiles[tab].filter(
      (file) => file.status === FileStatus.SUCCESS && !!file.attachmentId
    );
  }

  /**
   * Deletes every file this modal has uploaded, used when it is dismissed.
   *
   * The documents it started on are left alone: the summary form still points
   * at them, so dismissing an edit has to put nothing at risk. Ones the edit
   * dropped are cleared once the request is submitted - by the backend for the
   * request's own, by `CalendarAttachmentsService` for this visit's uploads.
   */
  private discardUploads(): void {
    const requestDocIds = new Set(this.initialDocs.map((doc) => doc.docId));

    for (const tab of this.assetTabs) {
      for (const file of this.getUploadedFiles(tab)) {
        const docId = file.attachmentId as string;
        if (requestDocIds.has(docId)) continue;

        this.fileUploadService.remove(docId).subscribe({
          error: (error) => console.error('Discarding a calendar attachment failed', error),
        });
      }
    }
  }

  /** Flattens every tab into the `Docs` list expected by the backend */
  private collectDocs(): ServicesCalendarDoc[] {
    return this.assetTabs.flatMap((tab) =>
      this.getUploadedFiles(tab).map((file) => ({
        docId: file.attachmentId as string,
        docType: this.uploadContent[tab].docType,
      }))
    );
  }
}
