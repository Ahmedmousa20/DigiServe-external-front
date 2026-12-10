import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  OnChanges,
  OnInit,
  AfterViewInit,
  OnDestroy,
  SimpleChanges,
  inject,
  forwardRef,
  ChangeDetectorRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { ProgressBarModule } from 'primeng/progressbar';
import {
  FileUploadItem,
  ValidationError,
  ValidationErrorType,
  FileStatus,
  FileUploadResponse,
  FileDownloadResponse,
} from './models/file-upload.models';
import { formatFileSize, isValidFileType, generateUUID } from './file-upload.utils';
import { Subscription } from 'rxjs';
import { FileUploadService } from './services/file-upload.service';
import { LanguageService } from '@core/services/shared/language.service';

/**
 * FileUploadComponent
 *
 * A reusable file upload component with support for:
 * - Single and multiple file uploads
 * - Drag and drop functionality
 * - File validation (size, type, count)
 * - Upload progress tracking
 * - File management (add, remove, status updates)
 * - Optional auto-upload to server
 * - RTL support
 * - Accessibility features
 *
 * @example
 * Manual mode (parent handles upload):
 * ```html
 * <app-file-upload
 *   [(files)]="uploadedFiles"
 *   (filesSelected)="onFilesSelected($event)">
 * </app-file-upload>
 * ```
 *
 * Auto-upload mode (component handles upload):
 * ```html
 * <app-file-upload
 *   [autoUpload]="true"
 *   [(files)]="uploadedFiles"
 *   (uploadComplete)="onUploadComplete($event)"
 *   (uploadError)="onUploadError($event)">
 * </app-file-upload>
 * ```
 */
@Component({
  selector: 'app-file-upload',
  imports: [CommonModule, TranslateModule, ButtonModule, ProgressBarModule, MessageModule],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent
  implements OnChanges, ControlValueAccessor, OnInit, AfterViewInit, OnDestroy {
  //#region Dependencies
  private fileUploadService = inject(FileUploadService);
  private translate = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  private languageService = inject(LanguageService);
  private translationChangeSubscription?: Subscription;
  //#endregion

  //#region Inputs
  /**
   * Enable automatic upload to server
   * When true, files are automatically uploaded after selection
   * When false, parent component must handle upload via filesSelected event
   * @default false
   */
  @Input() autoUpload: boolean = false;
  @Input() isUploadButtonText?: boolean = true;

  /**
   * Enable multiple file upload mode
   * @default false
   */
  @Input() multiple: boolean = false;

  /**
   * Array of accepted file types (extensions or MIME types)
   * @default ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg']
   */
  @Input() acceptedFileTypes: string[] = [
    '.pdf',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.png',
    '.jpg',
    '.jpeg',
  ];

  /**
   * Maximum file size in bytes
   * @default 10485760 (10MB)
   */
  @Input() maxFileSize: number = 3145728; // 3MB in bytes

  /**
   * Message shown when a picked file is larger than `maxFileSize`, in place of
   * the generic 'FILE_UPLOAD.VALIDATION.FILE_SIZE_EXCEEDED' one. Pass it
   * already translated.
   */
  @Input() fileSizeExceededMessage?: string;

  /**
   * Maximum number of files allowed in multiple upload mode
   * @default 10
   */
  @Input() maxFileCount: number = 10;
  /**
   * Reject the complete selection when it would exceed maxFileCount.
   * By default the component preserves its existing behaviour of accepting
   * the files that fit in the remaining slots.
   */
  @Input() rejectExcessFilesAtomically: boolean = false;

  /**
   * Optional check run on every file that passed the size and type validation,
   * before it is added to the list or uploaded - so a rejected file never
   * reaches the server. Return an error message to reject the file (shown like
   * any other validation error), or null to accept it.
   */
  @Input() fileValidator?: (file: File) => Promise<string | null> | string | null;
  /** Optional display override; defaults to the file types used by validation. */
  @Input() acceptedFormats?: string;

  /**
   * Main text displayed in the upload zone
   * If not provided, uses translation key 'FILE_UPLOAD.UPLOAD_ZONE.TITLE'
   * @default undefined (uses i18n)
   */
  @Input() uploadZoneText?: string;

  @Input() isUploadZoneText?: boolean = true;

  /**
   * Sub-text displayed in the upload zone with file requirements
   * If not provided, uses translation key 'FILE_UPLOAD.UPLOAD_ZONE.SUBTITLE'
   * @default undefined (uses i18n)
   */
  @Input() uploadZoneSubText?: string;
  @Input() isUploadZoneSubTextTranslated?: boolean = true;

  /**
   * Append the configured supported formats to a custom uploadZoneSubText.
   * Custom subtitles normally already state the file requirements.
   * @default false
   */
  @Input() appendUploadFormats: boolean = false;

  /**
   * Full requirements hint rendered verbatim in the upload zone (no size/format
   * sentence is appended). Use when the copy must match a design exactly.
   * Supports line breaks via "\n". Takes precedence over uploadZoneSubText.
   * @default undefined
   */
  @Input() uploadZoneHint?: string;

  /**
   * Enable or disable drag-and-drop functionality
   * @default true
   */
  @Input() enableDragDrop: boolean = true;

  /**
   * Custom CSS class to apply to the component container
   * @default ''
   */
  @Input() customClass: string = '';

  /**
   * Disable the component (no file selection allowed)
   * @default false
   */
  @Input() disabled: boolean = false;

  /**
   * Enable readonly mode - displays files without upload/remove capabilities
   * @default false
   */
  @Input() readonly: boolean = false;

  /**
   * Enable download buttons for files
   * When readonly is true, this defaults to true
   * @default true
   */
  @Input() enableDownload: boolean = true;

  /**
   * Show file size in readonly mode
   * @default true
   */
  @Input() showFileSizeInReadonly: boolean = true;

  /**
   * Array of files in the upload queue
   * Allows parent component to control the file list
   * @default []
   */
  @Input() files: FileUploadItem[] = [];
  //#endregion

  //#region Outputs
  /**
   * Emitted when files are selected and validated
   * Contains array of native File objects
   */
  @Output() filesSelected = new EventEmitter<File[]>();

  /**
   * Emitted when a file is removed from the list
   * Contains the removed FileUploadItem
   */
  @Output() fileRemoved = new EventEmitter<FileUploadItem>();

  /**
   * Emitted when file validation fails
   * Contains validation error details
   */
  @Output() validationError = new EventEmitter<ValidationError>();

  /**
   * Emitted when the files array changes
   * Supports two-way binding with [(files)]
   */
  @Output() filesChange = new EventEmitter<FileUploadItem[]>();

  /**
   * Emitted when a file upload completes successfully (auto-upload mode only)
   * Contains the file item and server response
   */
  @Output() uploadComplete = new EventEmitter<{
    file: FileUploadItem;
    response: FileUploadResponse;
  }>();

  /**
   * Emitted when a file upload fails (auto-upload mode only)
   * Contains the file item and error details
   */
  @Output() uploadError = new EventEmitter<{ file: FileUploadItem; error: any }>();

  /**
   * Emitted when a file download is initiated
   */
  @Output() downloadStarted = new EventEmitter<FileUploadItem>();

  /**
   * Emitted when a file download completes successfully
   */
  @Output() downloadComplete = new EventEmitter<FileUploadItem>();

  /**
   * Emitted when a file download fails
   */
  @Output() downloadError = new EventEmitter<{ file: FileUploadItem; error: any }>();
  //#endregion

  //#region ViewChild
  /**
   * Reference to the hidden file input element
   */
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  //#endregion

  //#region Public Properties
  /**
   * Tracks whether files are being dragged over the upload zone
   */
  public isDragOver: boolean = false;

  /**
   * Expose FileStatus enum to template
   */
  public readonly FileStatus = FileStatus;

  /**
   * Array of validation error messages to display
   */
  public errorMessages: Array<{ id: string; message: string; timeout?: any }> = [];

  /**
   * Screen reader announcement text
   */
  public screenReaderAnnouncement: string = '';

  /**
   * Map of local file IDs to server attachment IDs (auto-upload mode only)
   */
  private uploadedFileIds: Map<string, string> = new Map();

  /**
   * Map of attachment IDs to FileUploadItem objects
   * Used to track existing files loaded from the server
   */
  private existingFileMap: Map<string, FileUploadItem> = new Map();

  /**
   * Track files currently being downloaded
   */
  private downloadingFiles: Set<string> = new Set();

  /**
   * Subscription for loading existing files to prevent race conditions
   */
  private loadExistingSubscription?: Subscription;

  /**
   * Computed property: readonly mode enables download by default
   */
  public get shouldShowDownload(): boolean {
    return this.enableDownload || this.readonly;
  }

  /**
   * ControlValueAccessor callbacks
   */
  private onChange: (value: string[] | string | null) => void = () => { };
  private onTouched: () => void = () => { };

  /**
   * Translated text properties
   */
  public uploadZoneTextTranslated: string = '';
  public uploadZoneSubTextTranslated: string = '';
  public uploadButtonLabelTranslated: string = '';

  /** Sub-text split into paragraphs on "\n" so each line gets design paragraph spacing. */
  public get uploadZoneSubTextLines(): string[] {
    return (this.uploadZoneSubTextTranslated || '').split('\n').filter((l) => l.trim().length);
  }
  //#endregion

  //#region Public Methods
  /**
   * Programmatically trigger the file selection dialog
   * Opens the native file browser
   */
  public triggerFileSelect(): void {
    if (this.disabled) {
      return;
    }
    this.fileInput.nativeElement.click();
  }

  /**
   * Remove a file from the upload list
   * In auto-upload mode, also deletes the file from the server
   * Emits fileRemoved event with the removed file details
   * Emits filesChange event for two-way binding support
   * @param file - The file item to remove
   */
  public removeFile(file: FileUploadItem): void {
    // Find the index of the file in the array
    const index = this.files.findIndex((f) => f.id === file.id);

    if (index === -1) {
      return;
    }

    // If auto-upload is enabled, check if file has a server attachment ID
    if (this.autoUpload) {
      const attachmentId = this.uploadedFileIds.get(file.id);
      if (attachmentId) {
        this.fileUploadService.remove(attachmentId).subscribe({
          next: () => {
            this.uploadedFileIds.delete(file.id);
          },
          error: (error) => {
            console.error('Failed to delete file from server:', error);
            // Still remove from UI even if server delete fails
          },
        });
      }
    }

    // When removing a file with attachmentId, update form control
    if (file.attachmentId) {
      // Remove from existingFileMap
      this.existingFileMap.delete(file.attachmentId);
    }

    // Remove the file from the array
    this.files = this.files.filter((f) => f.id !== file.id);

    // Force change detection to ensure UI updates
    this.cdr.detectChanges();

    // Mark as touched - user interacted with the component
    this.onTouched();

    // Notify form control of value change
    // This will remove attachmentId from the array and call notifyFormControl()
    this.notifyFormControl();

    // Announce to screen readers
    this.translate
      .get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_REMOVED', {
        fileName: file.name,
      })
      .subscribe((message) => {
        this.announceToScreenReader(message);
      });

    // Emit events
    this.fileRemoved.emit(file);
    this.filesChange.emit(this.files);
  }

  /**
   * Update the status of a file by its ID
   * Allows parent component to control upload progress and status
   * @param fileId - The unique identifier of the file to update
   * @param status - The new status to set
   * @param progress - Optional progress percentage (0-100)
   * @param error - Optional error message if status is ERROR
   */
  public updateFileStatus(
    fileId: string,
    status: FileStatus,
    progress?: number,
    error?: string
  ): void {
    // Find the file by ID
    const file = this.files.find((f) => f.id === fileId);

    if (!file) {
      console.warn(`File with ID ${fileId} not found`);
      return;
    }

    // Update file properties
    file.status = status;

    if (progress !== undefined) {
      file.progress = Math.max(0, Math.min(100, progress)); // Clamp between 0-100
    }

    if (error !== undefined) {
      file.error = error;
    }

    // Set uploadedAt timestamp when status is SUCCESS
    if (status === FileStatus.SUCCESS && !file.uploadedAt) {
      file.uploadedAt = new Date();
    }

    // Announce status changes to screen readers
    if (status === FileStatus.UPLOADING) {
      this.translate
        .get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_UPLOADING', {
          fileName: file.name,
        })
        .subscribe((message) => {
          this.announceToScreenReader(message);
        });
    } else if (status === FileStatus.SUCCESS) {
      this.translate
        .get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_UPLOAD_SUCCESS', {
          fileName: file.name,
        })
        .subscribe((message) => {
          this.announceToScreenReader(message);
        });
    } else if (status === FileStatus.ERROR) {
      this.translate
        .get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_UPLOAD_ERROR', {
          fileName: file.name,
        })
        .subscribe((message) => {
          this.announceToScreenReader(message);
        });
    }

    // Force change detection to ensure UI updates
    this.cdr.detectChanges();

    // Emit filesChange event for two-way binding
    this.filesChange.emit(this.files);
  }

  /**
   * Clear all files from the upload list
   * Removes all files and emits filesChange event
   */
  public clearFiles(): void {
    this.files = [];
    this.uploadedFileIds.clear();
    this.existingFileMap.clear();
    this.cdr.detectChanges();
    this.filesChange.emit(this.files);
  }

  /**
   * Get server attachment IDs for successfully uploaded files (auto-upload mode only)
   * Also includes attachment IDs from existing files loaded via loadExistingFiles()
   * @returns Array of server attachment IDs
   */
  public getUploadedAttachmentIds(): string[] {
    return this.files
      .filter((f) => f.status === FileStatus.SUCCESS)
      .map((f) => {
        // Check if file has attachmentId (existing file) or uploadedFileIds (newly uploaded)
        return f.attachmentId || this.uploadedFileIds.get(f.id);
      })
      .filter((id): id is string => id !== undefined);
  }

  /**
   * Download a file from the server
   * Initiates download for a file that has an attachmentId
   * Emits download events and shows loading state during download
   * @param file - The file item to download
   */
  // public downloadFile(file: FileUploadItem): void {
  //   // Check if file has attachmentId
  //   if (!file.attachmentId) {
  //     this.translate.get('FILE_UPLOAD.VALIDATION.CANNOT_DOWNLOAD_NO_ID', {
  //       fileName: file.name
  //     }).subscribe(message => {
  //       this.addError(message);
  //     });
  //     return;
  //   }

  //   // Prevent multiple simultaneous downloads of the same file
  //   if (file.isDownloading || this.downloadingFiles.has(file.id)) {
  //     return;
  //   }

  //   // Also check by attachmentId to prevent duplicate downloads of the same attachment
  //   const isAttachmentBeingDownloaded = Array.from(this.downloadingFiles).some(fileId => {
  //     const existingFile = this.files.find(f => f.id === fileId);
  //     return existingFile?.attachmentId === file.attachmentId;
  //   });

  //   if (isAttachmentBeingDownloaded) {
  //     return;
  //   }

  //   // Set isDownloading flag to true
  //   file.isDownloading = true;
  //   this.downloadingFiles.add(file.id);

  //   // Set a timeout to reset status if download takes too long (30 seconds)
  //   const downloadTimeout = setTimeout(() => {
  //     if (file.isDownloading) {
  //       this.translate.get('FILE_UPLOAD.ERRORS.DOWNLOAD_TIMEOUT', {
  //         fileName: file.name
  //       }).subscribe(message => {
  //         this.addError(message);
  //       });
  //       this.resetDownloadStatus(file);
  //     }
  //   }, 30000); // 30 seconds timeout

  //   // Store timeout ID to clear it later
  //   (file as any).downloadTimeoutId = downloadTimeout;

  //   // Emit downloadStarted event
  //   this.downloadStarted.emit(file);

  //   // Announce to screen readers
  //   this.translate.get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_DOWNLOADING', {
  //     fileName: file.name
  //   }).subscribe(message => {
  //     this.announceToScreenReader(message);
  //   });

  //   // Call FileUploadService.downloadSingle() with attachmentId
  //   this.fileUploadService.downloadSingle(file.attachmentId).subscribe({
  //     next: (response) => {
  //       try {
  //         // On success: call downloadBase64File() and emit downloadComplete
  //         this.fileUploadService.downloadBase64File(
  //           response.fileBytes,
  //           response.fileName,
  //           response.contentType
  //         );

  //         // Emit downloadComplete event
  //         this.downloadComplete.emit(file);

  //         // Announce success to screen readers
  //         this.translate.get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_DOWNLOAD_SUCCESS', {
  //           fileName: file.name
  //         }).subscribe(message => {
  //           this.announceToScreenReader(message);
  //         });
  //       } catch (downloadError) {
  //         this.translate.get('FILE_UPLOAD.ERRORS.DOWNLOAD_FAILED', {
  //           fileName: file.name
  //         }).subscribe(message => {
  //           this.addError(message);
  //         });
  //       } finally {
  //         // Always reset download status, regardless of success or failure
  //         this.resetDownloadStatus(file);
  //       }
  //     },
  //     error: (error) => {
  //       // On error: emit downloadError and show error message
  //       console.error('❌ Download failed for file:', file.name, 'Error:', error);

  //       this.translate.get('FILE_UPLOAD.ERRORS.DOWNLOAD_FAILED', {
  //         fileName: file.name
  //       }).subscribe(message => {
  //         const errorMessage = error.error?.message || message;
  //         this.addError(errorMessage);
  //       });

  //       // Emit downloadError event
  //       this.downloadError.emit({ file, error });

  //       // Announce error to screen readers
  //       this.translate.get('FILE_UPLOAD.ANNOUNCEMENTS.FILE_DOWNLOAD_ERROR', {
  //         fileName: file.name
  //       }).subscribe(message => {
  //         this.announceToScreenReader(message);
  //       });

  //       // Always reset download status on error
  //       this.resetDownloadStatus(file);
  //     }
  //   });
  // }

  viewFile(file: FileUploadItem) {
    if (!file.attachmentId) return;
    this.fileUploadService.PreviewFileInPopup(file.attachmentId);
  }

  /**
   * Load existing files from attachment IDs
   * Fetches file metadata from the server and populates the files array
   * Used in edit mode to display previously uploaded files
   * @param attachmentIds - Array of server attachment IDs to load
   */
  public loadExistingFiles(attachmentIds: string[]): void {
    // Return early if array is empty
    if (!attachmentIds || attachmentIds.length === 0) {
      return;
    }

    // Cancel any previous loading subscription
    if (this.loadExistingSubscription) {
      this.loadExistingSubscription.unsubscribe();
    }

    // Call FileUploadService.downloadMultiple() to fetch file metadata
    this.loadExistingSubscription = this.fileUploadService
      .downloadMultiple(attachmentIds)
      .subscribe({
        next: (responses) => {
          // For each response, create FileUploadItem with status SUCCESS
          const fileItems: FileUploadItem[] = responses.map((response, index) => {
            const fileItem: FileUploadItem = {
              id: generateUUID(),
              file: null, // No File object for existing files
              name: response.fileName,
              size: 0, // Size not provided in response, will be calculated from base64
              sizeFormatted: '', // Will be set below
              type: response.contentType,
              status: FileStatus.SUCCESS,
              progress: 100,
              uploadedAt: new Date(),
              attachmentId: attachmentIds[index], // Set attachmentId field
              isDownloading: false,
            };

            // Calculate size from base64 fileBytes if available
            if (response.fileBytes) {
              // Base64 size approximation: (base64Length * 3) / 4
              const base64Length = response.fileBytes.length;
              fileItem.size = Math.floor((base64Length * 3) / 4);
            }

            // Calculate and set sizeFormatted using formatFileSize utility
            fileItem.sizeFormatted = formatFileSize(fileItem.size);

            // Store in existingFileMap for tracking
            this.existingFileMap.set(attachmentIds[index], fileItem);

            return fileItem;
          });

          // Add items to files array
          this.files = [...this.files, ...fileItems];

          // Force change detection to ensure UI updates
          this.cdr.detectChanges();

          // Emit filesChange event
          this.filesChange.emit(this.files);

          // Announce to screen readers
          const fileCount = fileItems.length;
          const translationKey =
            fileCount === 1
              ? 'FILE_UPLOAD.ANNOUNCEMENTS.FILE_UPLOADED_SINGLE'
              : 'FILE_UPLOAD.ANNOUNCEMENTS.FILE_UPLOADED_MULTIPLE';

          this.translate.get(translationKey, { count: fileCount }).subscribe((message) => {
            this.announceToScreenReader(message);
          });
        },
        error: (error) => {
          // Catch service errors when fetching metadata
          console.error('Failed to load existing files:', error);

          // Display user-friendly error messages using addError()
          this.translate.get('FILE_UPLOAD.ERRORS.LOAD_EXISTING_FAILED').subscribe((message) => {
            const errorMessage = error.error?.message || message;
            this.addError(errorMessage);

            // Announce error to screen readers
            this.announceToScreenReader(message);
          });

          // Note: Partial failures are not supported by the current backend API
          // The downloadMultiple endpoint returns all files or fails completely
          // If partial failure support is needed, the backend would need to return
          // individual success/failure status for each attachment ID
        },
      });
  }

  /**
   * Force refresh the component state based on current form control value
   * Useful for debugging navigation issues
   */
  public refreshFromFormControl(): void {
    // This method can be called from parent components to force a refresh
    // The actual refresh will happen when writeValue is called by the form control
  }

  /**
   * Reset download status for all files
   * Useful for error recovery or debugging
   */
  public resetAllDownloadStatuses(): void {
    this.files.forEach((file) => {
      if (file.isDownloading) {
        this.resetDownloadStatus(file);
      }
    });
  }

  /**
   * Reset download status for a file
   * Ensures the file can be downloaded again after completion or failure
   * @param file - The file to reset download status for
   * @private
   */
  private resetDownloadStatus(file: FileUploadItem): void {
    // Clear download timeout if it exists
    const timeoutId = (file as any).downloadTimeoutId;
    if (timeoutId) {
      clearTimeout(timeoutId);
      delete (file as any).downloadTimeoutId;
    }

    // Reset isDownloading flag
    file.isDownloading = false;

    // Remove from downloading files set
    this.downloadingFiles.delete(file.id);

    // Force change detection to update UI
    this.cdr.detectChanges();
  }

  /**
   * Add a validation error message to the display
   * Auto-dismisses after 5 seconds
   * @param message - The error message to display
   */
  public addError(message: string): void {
    const errorId = generateUUID();
    const timeout = setTimeout(() => {
      this.removeError(errorId);
    }, 5000); // Auto-dismiss after 5 seconds

    this.errorMessages.push({
      id: errorId,
      message: message,
      timeout: timeout,
    });
  }

  /**
   * Remove an error message from the display
   * @param errorId - The ID of the error to remove
   */
  public removeError(errorId: string): void {
    const errorIndex = this.errorMessages.findIndex((e) => e.id === errorId);

    if (errorIndex !== -1) {
      const error = this.errorMessages[errorIndex];

      // Clear the timeout if it exists
      if (error.timeout) {
        clearTimeout(error.timeout);
      }

      // Remove the error from the array
      this.errorMessages.splice(errorIndex, 1);
    }
  }
  //#endregion

  //#region Event Handlers - Keyboard
  /**
   * Handle keyboard events on the upload zone
   * Allows keyboard users to trigger file selection with Enter or Space
   * @param event - The keyboard event
   */
  public onUploadZoneKeydown(event: KeyboardEvent): void {
    if (this.disabled) {
      return;
    }

    // Trigger file selection on Enter or Space key
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.triggerFileSelect();
    }
  }

  /**
   * Handle keyboard events on the file input
   * @param _event - The keyboard event (unused, allows default behavior)
   */
  public onFileInputKeydown(_event: KeyboardEvent): void {
    // Allow default behavior for file input
  }

  /**
   * Handle keyboard events on delete buttons
   * @param event - The keyboard event
   * @param file - The file to delete
   */
  public onDeleteButtonKeydown(event: KeyboardEvent, file: FileUploadItem): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.removeFile(file);
    }
  }
  //#endregion

  //#region Event Handlers - Drag and Drop
  /**
   * Handle dragover event on the upload zone
   * Adds visual feedback and prevents default browser behavior
   * @param event - The drag event
   */
  public onDragOver(event: DragEvent): void {
    if (this.disabled || !this.enableDragDrop || this.readonly) {
      return;
    }

    // Prevent default behavior to allow drop
    event.preventDefault();
    event.stopPropagation();

    // Add visual feedback
    this.isDragOver = true;
  }

  /**
   * Handle dragleave event on the upload zone
   * Removes visual feedback when drag leaves the zone
   * @param event - The drag event
   */
  public onDragLeave(event: DragEvent): void {
    if (this.disabled || !this.enableDragDrop || this.readonly) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    // Remove visual feedback
    this.isDragOver = false;
  }

  /**
   * Handle drop event on the upload zone
   * Extracts files from DataTransfer and processes them through validation
   * @param event - The drag event
   */
  public onDrop(event: DragEvent): void {
    if (this.disabled || !this.enableDragDrop || this.readonly) {
      return;
    }

    // Prevent default browser behavior
    event.preventDefault();
    event.stopPropagation();

    // Remove visual feedback
    this.isDragOver = false;

    // Extract files from DataTransfer
    const dataTransfer = event.dataTransfer;
    if (!dataTransfer || !dataTransfer.files || dataTransfer.files.length === 0) {
      return;
    }

    const droppedFiles = Array.from(dataTransfer.files);

    // In single upload mode, only take the first file
    const filesToProcess = this.multiple ? droppedFiles : [droppedFiles[0]];

    // Process files through validation
    this.addValidatedFiles(filesToProcess);
  }
  //#endregion

  //#region Event Handlers - File Input
  /**
   * Handle file selection from the file input element
   * Processes selected files and emits filesSelected event
   * @param event - The change event from the file input
   */
  public onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const selectedFiles = Array.from(input.files);

    // In single upload mode, only take the first file
    const filesToProcess = this.multiple ? selectedFiles : [selectedFiles[0]];

    // Process files through validation
    this.addValidatedFiles(filesToProcess);

    // Reset the input value to allow selecting the same file again
    input.value = '';
  }
  //#endregion

  //#region Private Methods - Validation
  /**
   * Validates a single file against size and type constraints
   * @param file - The file to validate
   * @returns ValidationError if validation fails, null if valid
   */
  private validateFile(file: File): ValidationError | null {
    // Check file size
    if (file.size > this.maxFileSize) {
      const maxSizeMB = (this.maxFileSize / (1024 * 1024)).toFixed(2);
      let message = this.fileSizeExceededMessage ?? '';
      if (!message) {
        this.translate
          .get('FILE_UPLOAD.VALIDATION.FILE_SIZE_EXCEEDED', {
            fileName: file.name,
            maxSize: maxSizeMB,
          })
          .subscribe((text) => {
            message = text;
          });
      }
      return {
        type: ValidationErrorType.FILE_SIZE_EXCEEDED,
        message: message,
        fileName: file.name,
      };
    }

    // Check file type
    if (!isValidFileType(file, this.acceptedFileTypes)) {
      const acceptedTypesStr = this.acceptedFileTypes.join(', ');
      let message = '';
      this.translate
        .get('FILE_UPLOAD.VALIDATION.INVALID_FILE_TYPE', {
          fileName: file.name,
          acceptedTypes: acceptedTypesStr,
        })
        .subscribe((text) => {
          message = text;
        });
      return {
        type: ValidationErrorType.INVALID_FILE_TYPE,
        message: message,
        fileName: file.name,
      };
    }

    return null;
  }

  /**
   * Processes selected files through validation and adds valid files to the list
   * Emits validation errors for invalid files and filesSelected event for valid files
   * @param selectedFiles - Array of files to validate and add
   */
  private addValidatedFiles(selectedFiles: File[]): void {
    // Mark as touched - user interacted with the component
    this.onTouched();

    // Check file count limit
    if (this.multiple) {
      // Calculate remaining slots: maxFileCount - files.length
      // This accounts for both existing files (loaded from attachmentIds) and newly added files
      const currentFileCount = this.files.length;
      const remainingSlots = this.maxFileCount - currentFileCount;
      const totalAfterAdd = currentFileCount + selectedFiles.length;

      // Prevent adding files if limit is reached
      if (remainingSlots <= 0) {
        this.translate
          .get('FILE_UPLOAD.VALIDATION.MAX_FILES_EXCEEDED', {
            maxFileCount: this.maxFileCount,
          })
          .subscribe((message) => {
            const error: ValidationError = {
              type: ValidationErrorType.MAX_FILES_EXCEEDED,
              message: message,
              fileName: undefined,
            };

            this.validationError.emit(error);
            this.addError(error.message);
          });
        return;
      }

      // Show appropriate error message if trying to add more files than available slots
      if (totalAfterAdd > this.maxFileCount) {
        this.translate
          .get('FILE_UPLOAD.VALIDATION.MAX_FILES_EXCEEDED_WITH_REMAINING', {
            remainingSlots: remainingSlots,
            maxFileCount: this.maxFileCount,
          })
          .subscribe((message) => {
            const error: ValidationError = {
              type: ValidationErrorType.MAX_FILES_EXCEEDED,
              message: message,
              fileName: undefined,
            };

            this.validationError.emit(error);
            this.addError(error.message);
          });

        // Some flows require a selection to be all-or-nothing. In that case,
        // do not upload any part of an oversized batch.
        if (this.rejectExcessFilesAtomically) {
          return;
        }

        // Otherwise, retain the historical behaviour and process only the
        // files that fit in the remaining slots.
        selectedFiles = selectedFiles.slice(0, remainingSlots);
      }
    } else {
      // Single file mode: check if a file already exists
      if (this.files.length > 0) {
        this.translate.get('FILE_UPLOAD.VALIDATION.FILE_ALREADY_EXISTS').subscribe((message) => {
          const error: ValidationError = {
            type: ValidationErrorType.MAX_FILES_EXCEEDED,
            message: message,
            fileName: undefined,
          };

          this.validationError.emit(error);
          this.addError(error.message);
        });
        return;
      }
    }

    const validFiles: File[] = [];
    const validFileItems: FileUploadItem[] = [];

    // Validate each file
    for (const file of selectedFiles) {
      const validationError = this.validateFile(file);

      if (validationError) {
        // Emit validation error
        this.validationError.emit(validationError);
        this.addError(validationError.message);
      } else {
        // File is valid, add to valid files array
        validFiles.push(file);

        // Create FileUploadItem
        const fileItem: FileUploadItem = {
          id: generateUUID(),
          file: file,
          name: file.name,
          size: file.size,
          sizeFormatted: formatFileSize(file.size),
          type: file.type,
          status: FileStatus.PENDING,
          progress: 0,
        };

        validFileItems.push(fileItem);
      }
    }

    if (validFileItems.length === 0) {
      return;
    }

    if (this.fileValidator) {
      void this.applyFileValidator(validFiles, validFileItems);
      return;
    }

    this.commitValidatedFiles(validFiles, validFileItems);
  }

  /**
   * Runs the host's `fileValidator` on files that already passed the size and
   * type checks, and only lets the accepted ones be added and uploaded
   * @param files - The native File objects that passed the built-in validation
   * @param fileItems - Their pending FileUploadItems, in the same order
   * @private
   */
  private async applyFileValidator(files: File[], fileItems: FileUploadItem[]): Promise<void> {
    const validator = this.fileValidator!;
    const results = await Promise.all(
      files.map(async (file) => {
        try {
          return await validator(file);
        } catch (error) {
          // A validator that cannot decide must not block the upload
          console.error('File validator failed', error);
          return null;
        }
      })
    );

    const acceptedFiles: File[] = [];
    const acceptedItems: FileUploadItem[] = [];

    results.forEach((message, index) => {
      if (!message) {
        acceptedFiles.push(files[index]);
        acceptedItems.push(fileItems[index]);
        return;
      }

      const error: ValidationError = {
        type: ValidationErrorType.CUSTOM_VALIDATION,
        message,
        fileName: files[index].name,
      };
      this.validationError.emit(error);
      this.addError(error.message);
    });

    if (acceptedItems.length > 0) {
      this.commitValidatedFiles(acceptedFiles, acceptedItems);
    } else {
      this.cdr.detectChanges();
    }
  }

  /**
   * Adds files that passed every validation to the list, emits the selection
   * events and starts the upload when auto-upload is enabled
   * @param validFiles - The native File objects to add
   * @param validFileItems - Their pending FileUploadItems, in the same order
   * @private
   */
  private commitValidatedFiles(validFiles: File[], validFileItems: FileUploadItem[]): void {
    this.files = [...this.files, ...validFileItems];

    // Force change detection to ensure UI updates
    this.cdr.detectChanges();

    // Announce to screen readers
    const fileCount = validFileItems.length;
    const translationKey =
      fileCount === 1
        ? 'FILE_UPLOAD.ANNOUNCEMENTS.FILE_SELECTED_SINGLE'
        : 'FILE_UPLOAD.ANNOUNCEMENTS.FILE_SELECTED_MULTIPLE';

    this.translate.get(translationKey, { count: fileCount }).subscribe((message) => {
      this.announceToScreenReader(message);
    });

    // Emit filesSelected event
    this.filesSelected.emit(validFiles);
    this.filesChange.emit(this.files);

    // If auto-upload is enabled, upload files automatically
    if (this.autoUpload) {
      this.uploadFilesToServer(validFileItems, validFiles);
    }
  }

  /**
   * Upload multiple files to the server in a single API call (auto-upload mode)
   * Updates file status and progress during upload
   * @param fileItems - The file items to upload
   * @param files - The native File objects
   * @private
   */
  private uploadFilesToServer(fileItems: FileUploadItem[], files: File[]): void {
    if (files.length === 0) {
      return;
    }

    // Update all files to uploading status
    fileItems.forEach((fileItem) => {
      this.updateFileStatus(fileItem.id, FileStatus.UPLOADING, 0);
    });

    // Upload all files in a single API call
    this.fileUploadService.uploadMultiple(files).subscribe({
      next: (event) => {
        if (event.type === 'progress' && event.progress !== undefined) {
          // Update progress for all files
          fileItems.forEach((fileItem) => {
            this.updateFileStatus(fileItem.id, FileStatus.UPLOADING, event.progress);
          });
        } else if (event.type === 'response' && event.data) {
          // Upload complete - map responses to file items
          event.data.forEach((responseStr, index) => {
            // Parse JSON string response
            let parsedResponse: any;
            try {
              parsedResponse =
                typeof responseStr === 'string' ? JSON.parse(responseStr) : responseStr;
            } catch (error) {
              console.error('Failed to parse upload response:', error);
              return;
            }

            const fileItem = fileItems[index];
            if (fileItem) {
              // Backend returns FileID (not id)
              const attachmentId = parsedResponse.FileID || parsedResponse.id;

              // Update status to success
              this.updateFileStatus(fileItem.id, FileStatus.SUCCESS, 100);

              // Store the server attachment ID
              this.uploadedFileIds.set(fileItem.id, attachmentId);

              // Set attachmentId on the file object so download button appears
              fileItem.attachmentId = attachmentId;

              // Emit upload complete event for each file
              this.uploadComplete.emit({
                file: fileItem,
                response: {
                  id: attachmentId,
                  url: parsedResponse.url || '',
                  fileName: fileItem.name,
                },
              });
            }
          });

          // Notify form control after all files are processed
          this.notifyFormControl();
        }
      },
      error: (error) => {
        // Upload failed - mark all files as error
        this.translate.get('FILE_UPLOAD.ERRORS.UPLOAD_FAILED').subscribe((message) => {
          const errorMessage = error.error?.message || message;
          fileItems.forEach((fileItem) => {
            this.updateFileStatus(fileItem.id, FileStatus.ERROR, 0, errorMessage);

            // Emit upload error event for each file
            this.uploadError.emit({
              file: fileItem,
              error: error,
            });
          });
        });

        console.error('Upload failed:', error);
      },
    });
  }
  //#endregion

  //#region Lifecycle Hooks
  /**
   * Angular lifecycle hook called on component initialization
   * Initializes translations for upload zone texts
   */
  ngOnInit(): void {
    this.initializeTranslations();
    // Lazy translation scopes can arrive after the language has changed.
    this.translationChangeSubscription = this.translate.onTranslationChange.subscribe(() => {
      this.initializeTranslations();
    });
    this.languageService.languageChanged$.subscribe(() => {
      this.initializeTranslations();
      this.getUploadZoneDescription();
    });
  }

  /**
   * Angular lifecycle hook called after view initialization
   * Ensures form control value is properly loaded if it exists
   */
  ngAfterViewInit(): void {
    // Small delay to ensure form control is properly initialized
    setTimeout(() => {
      // Check if we need to load existing files based on current form control value
      // This handles cases where the component is initialized with an existing value
      // (e.g., when navigating back to a step with uploaded files)

      // If we have no files but the component is in auto-upload mode,
      // it might mean we need to check if there's a form control value to load
      if (this.files.length === 0 && this.autoUpload) {
      }
    }, 0);
  }

  /**
   * Angular lifecycle hook called when component is destroyed
   * Cleanup any pending downloads and timeouts
   */
  ngOnDestroy(): void {
    this.translationChangeSubscription?.unsubscribe();
    // Reset download status for all files to clear timeouts
    this.files.forEach((file) => {
      if (file.isDownloading) {
        this.resetDownloadStatus(file);
      }
    });

    // Clear any pending load existing subscription
    if (this.loadExistingSubscription) {
      this.loadExistingSubscription.unsubscribe();
    }

    // Clear the downloading files set
    this.downloadingFiles.clear();
  }

  /**
   * Angular lifecycle hook called when input properties change
   * Handles files input changes from parent component
   * @param changes - Object containing the changed properties
   */
  ngOnChanges(changes: SimpleChanges): void {
    // Handle files input changes from parent
    if (changes['files'] && !changes['files'].firstChange) {
      // Files array was updated by parent component
      // Emit filesChange event to notify parent of the change
      // This ensures two-way binding stays in sync
      this.filesChange.emit(this.files);
    }

    // Re-initialize translations if inputs change
    if (
      changes['uploadZoneText'] ||
      changes['uploadZoneSubText'] ||
      changes['appendUploadFormats'] ||
      changes['uploadZoneHint'] ||
      changes['acceptedFileTypes'] ||
      changes['acceptedFormats'] ||
      changes['maxFileCount'] ||
      changes['maxFileSize']
    ) {
      this.initializeTranslations();
    }
  }
  //#endregion

  //#region Private Methods - Translations
  /**
   * Initialize translations for upload zone texts
   * Uses provided inputs or falls back to i18n translations
   * @private
   */
  private initializeTranslations(): void {
    // Upload zone title
    if (this.uploadZoneText) {
      this.uploadZoneTextTranslated = this.uploadZoneText;
    } else {
      // Use button label for simple mode (no drag-drop), title for drag-drop mode
      const titleKey = !this.enableDragDrop
        ? 'COMMON.BUTTON_LABEL'
        : 'FILE_UPLOAD.UPLOAD_ZONE.TITLE';

      this.translate.get(titleKey).subscribe((text) => {
        this.uploadZoneTextTranslated = text;
      });
    }

    // Button label for simple mode
    this.translate.get('COMMON.BUTTON_LABEL').subscribe((text) => {
      this.uploadButtonLabelTranslated = text;
    });

    // Keep automatic hints aligned with the file types used by validation.
    const acceptedFormats = this.acceptedFormats ?? this.acceptedFileTypes.join(', ');

    // Upload zone subtitle with interpolation
    if (this.uploadZoneHint) {
      this.uploadZoneSubTextTranslated = this.uploadZoneHint;
    } else if (this.uploadZoneSubText) {
      if (!this.appendUploadFormats) {
        this.uploadZoneSubTextTranslated = this.uploadZoneSubText;
      } else {
        this.translate
          .get('FILE_UPLOAD.UPLOAD_ZONE.SUPPORTED_FORMATS', { acceptedFormats })
          .subscribe((formats) => {
            this.uploadZoneSubTextTranslated = `${this.uploadZoneSubText} ${formats}`;
          });
      }
    } else {
      const maxSizeMB = (this.maxFileSize / (1024 * 1024)).toFixed(0);
      this.translate
        .get(
          ['FILE_UPLOAD.UPLOAD_ZONE.SUBTITLE', 'FILE_UPLOAD.UPLOAD_ZONE.DOC_IMAGE_UPLOAD_FORMATES'],
          {
            maxFileCount: this.maxFileCount,
            maxFileSize: maxSizeMB,
            acceptedFormats,
          }
        )
        .subscribe((translations) => {
          const subtitle = translations['FILE_UPLOAD.UPLOAD_ZONE.SUBTITLE'];
          const formats = translations['FILE_UPLOAD.UPLOAD_ZONE.DOC_IMAGE_UPLOAD_FORMATES'];
          this.uploadZoneSubTextTranslated = `${subtitle} ${formats}`;
        });
    }
  }
  //#endregion

  //#region Private Methods - Accessibility
  /**
   * Announce a message to screen readers
   * @param message - The message to announce
   */
  private announceToScreenReader(message: string): void {
    this.screenReaderAnnouncement = message;

    // Clear the announcement after a short delay to allow for multiple announcements
    setTimeout(() => {
      this.screenReaderAnnouncement = '';
    }, 1000);
  }
  //#endregion

  //#region Template Helper Methods
  /**
   * Check whether a file is an Excel file (by MIME type or extension)
   * @param file - The file item
   * @returns true if the file is an Excel workbook
   */
  public isExcelFile(file: FileUploadItem): boolean {
    const excelMimeTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (file.type && excelMimeTypes.includes(file.type.toLowerCase())) {
      return true;
    }

    const extension = file.name?.split('.').pop()?.toLowerCase();
    return extension === 'xls' || extension === 'xlsx';
  }

  /**
   * TrackBy function for file list to improve performance
   * @param _index - The index of the item (unused)
   * @param file - The file item
   * @returns The unique identifier for the file
   */
  public trackByFileId(_index: number, file: FileUploadItem): string {
    return file.id;
  }

  /**
   * TrackBy function for error messages to improve performance
   * @param _index - The index of the item (unused)
   * @param error - The error item
   * @returns The unique identifier for the error
   */
  public trackByErrorId(_index: number, error: { id: string; message: string }): string {
    return error.id;
  }

  /**
   * Get ARIA label for a file item
   * @param file - The file item
   * @returns The ARIA label text
   */
  public getFileAriaLabel(file: FileUploadItem): string {
    let statusText = '';

    // Check if file is currently being downloaded
    if (file.isDownloading) {
      this.translate.get('FILE_UPLOAD.STATUS.DOWNLOADING').subscribe((text) => {
        statusText = text;
      });
    } else {
      switch (file.status) {
        case FileStatus.PENDING:
          this.translate.get('FILE_UPLOAD.STATUS.PENDING').subscribe((text) => {
            statusText = text;
          });
          break;
        case FileStatus.UPLOADING:
          this.translate
            .get('FILE_UPLOAD.STATUS.UPLOADING_PROGRESS', {
              progress: file.progress,
            })
            .subscribe((text) => {
              statusText = text;
            });
          break;
        case FileStatus.SUCCESS:
          this.translate.get('FILE_UPLOAD.STATUS.SUCCESS').subscribe((text) => {
            statusText = text;
          });
          break;
        case FileStatus.ERROR:
          this.translate.get('FILE_UPLOAD.STATUS.ERROR').subscribe((text) => {
            statusText = text;
            if (file.error) {
              statusText += `: ${file.error}`;
            }
          });
          break;
      }
    }

    // Add downloadable status when download is available
    if (this.shouldShowDownload && file.attachmentId && !file.isDownloading) {
      this.translate.get('FILE_UPLOAD.STATUS.DOWNLOADABLE').subscribe((text) => {
        statusText += ', ' + text;
      });
    }

    return `${file.name}, ${file.sizeFormatted}, ${statusText}`;
  }

  /**
   * Get the upload zone description for accessibility
   * @returns The description text
   */
  public getUploadZoneDescription(): string {
    const fileTypes = this.acceptedFileTypes.join(', ');
    const maxSizeMB = (this.maxFileSize / (1024 * 1024)).toFixed(0);

    let description = '';
    const modeKey = this.multiple
      ? 'FILE_UPLOAD.ARIA.MODE_MULTIPLE'
      : 'FILE_UPLOAD.ARIA.MODE_SINGLE';

    this.translate.get(modeKey).subscribe((modeText) => {
      const dragDropKey = this.enableDragDrop
        ? 'FILE_UPLOAD.UPLOAD_ZONE.CLICK_OR_DRAG'
        : 'FILE_UPLOAD.UPLOAD_ZONE.CLICK_TO_SELECT';

      this.translate.get(dragDropKey).subscribe((dragDropText) => {
        this.translate
          .get('FILE_UPLOAD.ARIA.UPLOAD_ZONE_DESCRIPTION', {
            mode: modeText,
            maxSize: maxSizeMB,
            maxCount: this.maxFileCount,
            types: fileTypes,
            dragDropText: dragDropText,
          })
          .subscribe((text) => {
            description = text;
          });
      });
    });

    return description;
  }
  //#endregion

  //#region ControlValueAccessor Implementation
  /**
   * Write a new value to the element (from form control)
   * Handles programmatic value changes from the form control
   * @param value - Array of attachment IDs for multiple mode, single string for single mode
   */
  writeValue(value: string[] | string | null): void {
    // Check if the value is actually different from current state to prevent redundant reloads
    if (this.isSameValue(value)) {
      return;
    }

    // Handle programmatic value changes from form control
    if (!value) {
      // If value is null or undefined, clear files
      this.clearFiles();
      return;
    }

    // Synchronously clear current files state before starting async load
    // This prevents old files from lingering if multiple writeValue calls occur
    this.files = [];
    this.existingFileMap.clear();
    this.uploadedFileIds.clear();

    // Cancel any ongoing reload
    if (this.loadExistingSubscription) {
      this.loadExistingSubscription.unsubscribe();
      this.loadExistingSubscription = undefined;
    }

    // Handle single upload mode (string value)
    if (!this.multiple && typeof value === 'string') {
      this.loadExistingFiles([value]);
      return;
    }

    // Handle multiple upload mode (array value)
    if (this.multiple && Array.isArray(value)) {
      // Check if value is a non-empty array of strings
      if (value.length > 0 && value.every((item) => typeof item === 'string')) {
        this.loadExistingFiles(value);
        return;
      }
    }

    // Invalid value type
    if (value !== null && value !== undefined) {
      const expectedType = this.multiple ? 'array of strings' : 'string';
      console.warn(
        `Invalid value type for FileUploadComponent. Expected ${expectedType}, got:`,
        typeof value
      );
    }
  }

  /**
   * Compares the incoming value with the currently loaded files
   * @param newValue - The value from form control
   * @returns true if the value is logically the same as current files
   * @private
   */
  private isSameValue(newValue: any): boolean {
    const currentIds = this.getUploadedAttachmentIds();

    if (!newValue) {
      return currentIds.length === 0;
    }

    if (this.multiple && Array.isArray(newValue)) {
      if (newValue.length !== currentIds.length) {
        return false;
      }
      // Compare arrays (assuming order doesn't strictly matter for equality check here, but sets are safer)
      const newSet = new Set(newValue);
      return currentIds.every((id) => newSet.has(id));
    }

    if (!this.multiple && typeof newValue === 'string') {
      return currentIds.length === 1 && currentIds[0] === newValue;
    }

    return false;
  }

  /**
   * Register a callback function to call when the value changes
   * @param fn - Callback function
   */
  registerOnChange(fn: (value: string[] | string | null) => void): void {
    this.onChange = fn;
  }

  /**
   * Register a callback function to call when the control is touched
   * @param fn - Callback function
   */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /**
   * Set the disabled state of the component
   * Propagates disabled state from form control to component
   * @param isDisabled - Whether the component should be disabled
   */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  /**
   * Notify form control of value changes
   * Called internally after file operations that affect attachment IDs
   * Ensures form control stays synchronized with uploaded files
   * @private
   */
  private notifyFormControl(): void {
    const attachmentIds = this.getUploadedAttachmentIds();

    // For single upload mode, return single string or null
    if (!this.multiple) {
      const singleValue = attachmentIds.length > 0 ? attachmentIds[0] : null;
      this.onChange(singleValue);
    } else {
      // For multiple upload mode, return array
      this.onChange(attachmentIds);
    }
  }
  //#endregion
}
