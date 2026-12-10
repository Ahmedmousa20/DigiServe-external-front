# FileUploadComponent

A flexible, reusable Angular component for handling file uploads with support for drag-and-drop, validation, progress tracking, and RTL layouts.

## Features

- ✅ Single and multiple file upload modes
- ✅ Drag-and-drop support with visual feedback
- ✅ File validation (type, size, count)
- ✅ Upload progress tracking
- ✅ File status management (pending, uploading, success, error)
- ✅ **Readonly mode for view-only scenarios**
- ✅ **Download functionality for existing files**
- ✅ **Edit mode with automatic file loading from attachment IDs**
- ✅ RTL (Right-to-Left) layout support
- ✅ Fully accessible (WCAG compliant)
- ✅ Keyboard navigation
- ✅ Customizable styling and labels
- ✅ Integration with PrimeNG components

## Installation

The component is part of the shared module. Ensure you have the following dependencies:

```bash
npm install primeng primeicons @ngx-translate/core
```

## Basic Usage

### Import the Component

```typescript
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';

@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [FileUploadComponent],
  // ...
})
export class MyFeatureComponent {
  // ...
}
```

### Simple Example

```html
<app-file-upload
  (filesSelected)="onFilesSelected($event)"
  (validationError)="onValidationError($event)">
</app-file-upload>
```

```typescript
export class MyFeatureComponent {
  onFilesSelected(files: File[]) {
    console.log('Selected files:', files);
    // Handle file upload logic
  }

  onValidationError(error: ValidationError) {
    console.error('Validation error:', error.message);
  }
}
```

## API Reference

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `autoUpload` | `boolean` | `false` | **NEW** Enable automatic upload to server |
| `multiple` | `boolean` | `false` | Enable multiple file selection |
| `acceptedFileTypes` | `string[]` | `['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.png', '.jpg', '.jpeg']` | Allowed file extensions or MIME types |
| `maxFileSize` | `number` | `10485760` (10MB) | Maximum file size in bytes |
| `maxFileCount` | `number` | `10` | Maximum number of files (multiple mode only) |
| `uploadZoneText` | `string` | `'ملفات لتحميل (اختياري)'` | Main text displayed in upload zone |
| `uploadZoneSubText` | `string` | `'الحد الأقصى لعدد الملفات...'` | Subtitle text with file requirements |
| `enableDragDrop` | `boolean` | `true` | Enable drag-and-drop functionality |
| `customClass` | `string` | `''` | Custom CSS class for styling |
| `disabled` | `boolean` | `false` | Disable the component |
| `files` | `FileUploadItem[]` | `[]` | File list (supports two-way binding) |
| `readonly` | `boolean` | `false` | **NEW** Enable readonly mode (view and download only) |
| `enableDownload` | `boolean` | `false` | **NEW** Show download buttons for files |
| `showFileSizeInReadonly` | `boolean` | `true` | **NEW** Display file size in readonly mode |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `filesSelected` | `EventEmitter<File[]>` | Emitted when files are selected and validated (manual mode) |
| `uploadComplete` | `EventEmitter<{file, response}>` | **NEW** Emitted when upload succeeds (auto-upload mode) |
| `uploadError` | `EventEmitter<{file, error}>` | **NEW** Emitted when upload fails (auto-upload mode) |
| `fileRemoved` | `EventEmitter<FileUploadItem>` | Emitted when a file is removed |
| `validationError` | `EventEmitter<ValidationError>` | Emitted when file validation fails |
| `filesChange` | `EventEmitter<FileUploadItem[]>` | Emitted for two-way binding support |
| `downloadStarted` | `EventEmitter<FileUploadItem>` | **NEW** Emitted when a file download is initiated |
| `downloadComplete` | `EventEmitter<FileUploadItem>` | **NEW** Emitted when a file download completes successfully |
| `downloadError` | `EventEmitter<{file, error}>` | **NEW** Emitted when a file download fails |

### Public Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `triggerFileSelect()` | None | Programmatically open file browser |
| `clearFiles()` | None | Remove all files from the list |
| `updateFileStatus()` | `fileId: string, status: FileStatus, progress?: number, error?: string` | Update the status of a specific file (manual mode) |
| `getUploadedAttachmentIds()` | None | **NEW** Get server attachment IDs (auto-upload mode) |
| `downloadFile()` | `file: FileUploadItem` | **NEW** Programmatically download a file |
| `loadExistingFiles()` | `attachmentIds: string[]` | **NEW** Load files from attachment IDs (edit mode) |

## Usage Examples

### Auto-Upload Mode (Recommended)

The component can automatically handle file uploads to the server:

```html
<app-file-upload
  [autoUpload]="true"
  [multiple]="true"
  [maxFileCount]="5"
  [(files)]="uploadedFiles"
  (uploadComplete)="onUploadComplete($event)"
  (uploadError)="onUploadError($event)"
  (fileRemoved)="onFileRemoved($event)">
</app-file-upload>
```

```typescript
export class MyFeatureComponent {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;
  uploadedFiles: FileUploadItem[] = [];

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    this.updateFormWithAttachments();
  }

  onUploadError(event: { file: FileUploadItem; error: any }) {
    console.error('Upload failed:', event.error);
  }

  onFileRemoved(file: FileUploadItem) {
    this.updateFormWithAttachments();
  }

  updateFormWithAttachments() {
    const attachmentIds = this.fileUpload.getUploadedAttachmentIds();
    this.form.patchValue({ attachmentIds });
  }
}
```

### Manual Mode (Advanced)

For custom upload logic, disable auto-upload:

```html
<app-file-upload
  [autoUpload]="false"
  [multiple]="true"
  [maxFileCount]="5"
  (filesSelected)="handleMultipleFiles($event)">
</app-file-upload>
```

### Custom File Types and Size

```html
<app-file-upload
  [acceptedFileTypes]="['.pdf', '.jpg', '.png']"
  [maxFileSize]="5242880"
  uploadZoneText="Upload Images or PDFs"
  uploadZoneSubText="Max 5MB per file">
</app-file-upload>
```

### Disable Drag-and-Drop

```html
<app-file-upload
  [enableDragDrop]="false"
  (filesSelected)="onFilesSelected($event)">
</app-file-upload>
```

### Two-Way Binding

```typescript
export class MyFeatureComponent {
  uploadedFiles: FileUploadItem[] = [];

  ngOnInit() {
    // Load existing files
    this.loadExistingFiles();
  }

  loadExistingFiles() {
    this.fileService.getFiles().subscribe(files => {
      this.uploadedFiles = files.map(f => ({
        id: f.id,
        file: null,
        name: f.name,
        size: f.size,
        sizeFormatted: formatFileSize(f.size),
        type: f.type,
        status: FileStatus.SUCCESS,
        progress: 100,
        uploadedAt: new Date(f.uploadedAt)
      }));
    });
  }
}
```

```html
<app-file-upload
  [(files)]="uploadedFiles"
  [multiple]="true">
</app-file-upload>
```

### Custom Styling

```html
<app-file-upload
  [customClass]="'my-custom-upload'"
  uploadZoneText="Drop your files here"
  uploadZoneSubText="or click to browse">
</app-file-upload>
```

```scss
.my-custom-upload {
  .upload-zone {
    border-radius: 12px;
    border-color: #007bff;
    background: linear-gradient(to bottom, #f8f9fa, #e9ecef);
    
    &:hover {
      background: #e3f2fd;
    }
  }
  
  .file-item {
    padding: 16px;
    border-radius: 8px;
  }
}
```

### Readonly Mode (View Only)

Display files in a view-only mode where users can see and download files but cannot add or remove them:

```html
<app-file-upload
  [readonly]="true"
  [files]="existingFiles"
  (downloadStarted)="onDownloadStarted($event)"
  (downloadComplete)="onDownloadComplete($event)"
  (downloadError)="onDownloadError($event)">
</app-file-upload>
```

```typescript
export class ViewDocumentComponent implements OnInit {
  existingFiles: FileUploadItem[] = [];

  ngOnInit() {
    // Load files from server
    this.documentService.getDocumentFiles(this.documentId).subscribe(files => {
      this.existingFiles = files.map(f => ({
        id: f.id,
        file: null,  // No File object for existing files
        name: f.name,
        size: f.size,
        sizeFormatted: this.formatFileSize(f.size),
        type: f.mimeType,
        status: FileStatus.SUCCESS,
        progress: 100,
        attachmentId: f.attachmentId,  // Required for downloads
        uploadedAt: new Date(f.uploadedAt)
      }));
    });
  }

  onDownloadStarted(file: FileUploadItem) {
  }

  onDownloadComplete(file: FileUploadItem) {
  }

  onDownloadError(event: { file: FileUploadItem; error: any }) {
    console.error('Download failed:', event.file.name, event.error);
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
```

**Readonly Mode Features:**
- Upload zone is hidden
- File removal buttons are hidden
- Download buttons are automatically shown
- Files can be clicked to download
- Drag-and-drop is disabled

### Download Functionality

Enable download buttons for files without entering readonly mode:

```html
<app-file-upload
  [autoUpload]="true"
  [enableDownload]="true"
  [multiple]="true"
  [(files)]="uploadedFiles"
  (downloadStarted)="onDownloadStarted($event)"
  (downloadComplete)="onDownloadComplete($event)">
</app-file-upload>
```

```typescript
export class DocumentManagementComponent {
  uploadedFiles: FileUploadItem[] = [];

  onDownloadStarted(file: FileUploadItem) {
    // Show loading indicator or notification
    this.toastService.info(`Downloading ${file.name}...`);
  }

  onDownloadComplete(file: FileUploadItem) {
    // Show success notification
    this.toastService.success(`${file.name} downloaded successfully`);
  }
}
```

**Download Features:**
- Works in both edit and readonly modes
- Shows loading spinner during download
- Preserves original file name and MIME type
- Handles download errors gracefully
- Accessible with keyboard navigation

### Edit Mode Integration

Automatically load existing files when editing a form with attachments:

```html
<form [formGroup]="workshopForm">
  <!-- Other form fields -->
  
  <app-file-upload
    [autoUpload]="true"
    [multiple]="true"
    [maxFileCount]="5"
    [enableDownload]="true"
    formControlName="attachmentIds"
    (uploadComplete)="onUploadComplete($event)"
    (fileRemoved)="onFileRemoved($event)">
  </app-file-upload>
</form>
```

```typescript
export class EditWorkshopComponent implements OnInit {
  workshopForm: FormGroup;
  workshopId: string;

  constructor(
    private fb: FormBuilder,
    private workshopService: WorkshopService,
    private route: ActivatedRoute
  ) {
    this.workshopForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      attachmentIds: [[]]  // Array of attachment IDs
    });
  }

  ngOnInit() {
    this.workshopId = this.route.snapshot.params['id'];
    this.loadWorkshop();
  }

  loadWorkshop() {
    this.workshopService.getWorkshop(this.workshopId).subscribe(workshop => {
      this.workshopForm.patchValue({
        title: workshop.title,
        description: workshop.description,
        attachmentIds: workshop.attachmentIds  // Component auto-loads files
      });
    });
  }

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    // New file uploaded - update form with new attachment ID
    const currentIds = this.workshopForm.get('attachmentIds')?.value || [];
    this.workshopForm.patchValue({
      attachmentIds: [...currentIds, event.response.id]
    });
  }

  onFileRemoved(file: FileUploadItem) {
    // File removed - update form to exclude attachment ID
    const currentIds = this.workshopForm.get('attachmentIds')?.value || [];
    this.workshopForm.patchValue({
      attachmentIds: currentIds.filter((id: string) => id !== file.attachmentId)
    });
  }

  saveWorkshop() {
    if (this.workshopForm.valid) {
      const formData = this.workshopForm.value;
      this.workshopService.updateWorkshop(this.workshopId, formData).subscribe({
        next: () => {
          this.toastService.success('Workshop updated successfully');
          this.router.navigate(['/workshops']);
        },
        error: (error) => {
          this.toastService.error('Failed to update workshop');
        }
      });
    }
  }
}
```

**Edit Mode Features:**
- Automatically loads existing files from attachment IDs
- Displays existing files with download capability
- Allows adding new files up to maxFileCount limit
- Allows removing existing files
- Synchronizes with form control value
- Maintains file count limits across existing and new files

### Advanced Edit Mode Example

Complete example with validation and error handling:

```typescript
export class AdvancedEditComponent implements OnInit {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;
  
  form: FormGroup;
  isLoading = false;
  maxFiles = 5;

  constructor(
    private fb: FormBuilder,
    private documentService: DocumentService,
    private toastService: ToastService
  ) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      attachmentIds: [[], [Validators.required, this.minFilesValidator(1)]]
    });
  }

  ngOnInit() {
    this.loadDocument();
  }

  loadDocument() {
    this.isLoading = true;
    this.documentService.getDocument(this.documentId).subscribe({
      next: (document) => {
        this.form.patchValue({
          title: document.title,
          attachmentIds: document.attachmentIds
        });
        this.isLoading = false;
      },
      error: (error) => {
        this.toastService.error('Failed to load document');
        this.isLoading = false;
      }
    });
  }

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    // Add new attachment ID to form
    const attachmentIds = this.fileUpload.getUploadedAttachmentIds();
    this.form.patchValue({ attachmentIds });
    this.form.get('attachmentIds')?.markAsTouched();
  }

  onFileRemoved(file: FileUploadItem) {
    // Update form when file is removed
    const attachmentIds = this.fileUpload.getUploadedAttachmentIds();
    this.form.patchValue({ attachmentIds });
    this.form.get('attachmentIds')?.markAsTouched();
  }

  onDownloadError(event: { file: FileUploadItem; error: any }) {
    this.toastService.error(`Failed to download ${event.file.name}`);
  }

  saveDocument() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = this.form.value;
    this.documentService.updateDocument(this.documentId, formData).subscribe({
      next: () => {
        this.toastService.success('Document updated successfully');
      },
      error: () => {
        this.toastService.error('Failed to update document');
      }
    });
  }

  private minFilesValidator(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!Array.isArray(value) || value.length < min) {
        return { minFiles: { required: min, actual: value?.length || 0 } };
      }
      return null;
    };
  }
}
```

```html
<form [formGroup]="form" (ngSubmit)="saveDocument()">
  <div class="form-field">
    <label for="title">Document Title *</label>
    <input id="title" formControlName="title" type="text" />
    <div *ngIf="form.get('title')?.invalid && form.get('title')?.touched" class="error">
      Title is required
    </div>
  </div>

  <div class="form-field">
    <label>Attachments *</label>
    <app-file-upload
      [autoUpload]="true"
      [multiple]="true"
      [maxFileCount]="maxFiles"
      [enableDownload]="true"
      formControlName="attachmentIds"
      (uploadComplete)="onUploadComplete($event)"
      (fileRemoved)="onFileRemoved($event)"
      (downloadError)="onDownloadError($event)">
    </app-file-upload>
    <div *ngIf="form.get('attachmentIds')?.invalid && form.get('attachmentIds')?.touched" class="error">
      At least one file is required
    </div>
  </div>

  <div class="form-actions">
    <button type="submit" [disabled]="form.invalid || isLoading">
      Save Document
    </button>
  </div>
</form>
```

### Programmatic Download

Trigger downloads programmatically from your component:

```typescript
export class DocumentListComponent {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;
  
  files: FileUploadItem[] = [];

  downloadAllFiles() {
    this.files.forEach(file => {
      if (file.attachmentId) {
        this.fileUpload.downloadFile(file);
      }
    });
  }

  downloadSpecificFile(fileId: string) {
    const file = this.files.find(f => f.id === fileId);
    if (file) {
      this.fileUpload.downloadFile(file);
    }
  }
}
```

## Integration with Upload Services

### Basic Upload Integration

```typescript
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { FileStatus } from '@shared/file-upload/models/file-upload.models';
import { ViewChild } from '@angular/core';

export class MyFeatureComponent {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;

  constructor(private uploadService: UploadService) {}

  onFilesSelected(files: File[]) {
    files.forEach(file => {
      const fileId = this.generateFileId(file);
      
      this.uploadService.upload(file).subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress) {
            const progress = Math.round(100 * event.loaded / event.total!);
            this.fileUpload.updateFileStatus(fileId, FileStatus.UPLOADING, progress);
          }
        },
        complete: () => {
          this.fileUpload.updateFileStatus(fileId, FileStatus.SUCCESS);
        },
        error: (error) => {
          this.fileUpload.updateFileStatus(
            fileId, 
            FileStatus.ERROR, 
            0, 
            error.message || 'Upload failed'
          );
        }
      });
    });
  }

  onFileRemoved(file: FileUploadItem) {
    if (file.status === FileStatus.SUCCESS) {
      // Delete from server
      this.uploadService.delete(file.id).subscribe();
    }
  }

  private generateFileId(file: File): string {
    return `${file.name}-${file.size}-${Date.now()}`;
  }
}
```

### Advanced Upload with Progress Tracking

```typescript
export class AdvancedUploadComponent {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;
  
  private uploadQueue = new Map<string, Subscription>();

  onFilesSelected(files: File[]) {
    files.forEach(file => {
      const fileId = generateUUID();
      
      const upload$ = this.uploadService.uploadWithProgress(file).pipe(
        tap(progress => {
          this.fileUpload.updateFileStatus(fileId, FileStatus.UPLOADING, progress);
        }),
        catchError(error => {
          this.fileUpload.updateFileStatus(fileId, FileStatus.ERROR, 0, error.message);
          return EMPTY;
        }),
        finalize(() => {
          this.uploadQueue.delete(fileId);
        })
      );

      this.uploadQueue.set(fileId, upload$.subscribe({
        complete: () => {
          this.fileUpload.updateFileStatus(fileId, FileStatus.SUCCESS);
        }
      }));
    });
  }

  onFileRemoved(file: FileUploadItem) {
    // Cancel ongoing upload
    const upload = this.uploadQueue.get(file.id);
    if (upload) {
      upload.unsubscribe();
      this.uploadQueue.delete(file.id);
    }

    // Delete from server if already uploaded
    if (file.status === FileStatus.SUCCESS) {
      this.uploadService.delete(file.id).subscribe();
    }
  }

  ngOnDestroy() {
    // Cancel all ongoing uploads
    this.uploadQueue.forEach(upload => upload.unsubscribe());
    this.uploadQueue.clear();
  }
}
```

### Upload Service Example

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private apiUrl = '/api/files';

  constructor(private http: HttpClient) {}

  upload(file: File): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(this.apiUrl, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  uploadWithProgress(file: File): Observable<number> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(this.apiUrl, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map(event => {
        if (event.type === HttpEventType.UploadProgress) {
          return Math.round(100 * event.loaded / (event.total || 1));
        }
        return 100;
      })
    );
  }

  delete(fileId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${fileId}`);
  }
}
```

## Data Models

### FileUploadItem

```typescript
interface FileUploadItem {
  id: string;                    // Unique identifier
  file: File | null;             // Native File object (null for existing files)
  name: string;                  // File name
  size: number;                  // File size in bytes
  sizeFormatted: string;         // Human-readable size
  type: string;                  // MIME type
  status: FileStatus;            // Current status
  progress: number;              // Upload progress (0-100)
  error?: string;                // Error message
  uploadedAt?: Date;             // Upload completion timestamp
  attachmentId?: string;         // **NEW** Server attachment ID for downloads
  isDownloading?: boolean;       // **NEW** Download in progress flag
}
```

### FileStatus

```typescript
enum FileStatus {
  PENDING = 'pending',      // File selected, not yet uploaded
  UPLOADING = 'uploading',  // Upload in progress
  SUCCESS = 'success',      // Upload completed successfully
  ERROR = 'error'           // Upload failed
}
```

### ValidationError

```typescript
interface ValidationError {
  type: ValidationErrorType;
  message: string;
  fileName?: string;
}

enum ValidationErrorType {
  FILE_SIZE_EXCEEDED = 'file_size_exceeded',
  INVALID_FILE_TYPE = 'invalid_file_type',
  MAX_FILES_EXCEEDED = 'max_files_exceeded'
}
```

## Accessibility

The component is fully accessible and follows WCAG guidelines:

- **Keyboard Navigation**: Upload zone is focusable with Tab, activated with Enter/Space
- **ARIA Labels**: All interactive elements have descriptive labels
- **Screen Reader Support**: Status changes are announced
- **Focus Indicators**: Visible focus outlines on all interactive elements
- **Color Contrast**: Meets WCAG AA standards

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Tab` | Navigate between upload zone and file items |
| `Enter` / `Space` | Activate upload zone or delete button |
| `Escape` | Close file browser dialog (browser default) |

## RTL Support

The component automatically supports RTL layouts for Arabic interfaces:

```html
<div dir="rtl">
  <app-file-upload
    uploadZoneText="ملفات لتحميل"
    uploadZoneSubText="الحد الأقصى لحجم الملف 10 ميجابايت">
  </app-file-upload>
</div>
```

RTL features:
- Text alignment: Right-aligned
- Icon positioning: Mirrored
- Progress bar: Right-to-left fill
- Delete button: Positioned on left side

## Troubleshooting

### Files Not Being Selected

**Problem**: Clicking the upload zone doesn't open the file browser.

**Solutions**:
- Check if the component is disabled: `[disabled]="false"`
- Verify there are no CSS styles blocking pointer events
- Check browser console for JavaScript errors

### Validation Errors Not Showing

**Problem**: Invalid files are accepted without error messages.

**Solutions**:
- Ensure you're listening to the `validationError` output
- Check that `acceptedFileTypes` and `maxFileSize` are set correctly
- Verify file extensions include the dot (e.g., `'.pdf'` not `'pdf'`)

### Drag-and-Drop Not Working

**Problem**: Files can't be dragged onto the upload zone.

**Solutions**:
- Verify `[enableDragDrop]="true"`
- Check if the component is disabled
- Ensure no parent elements are preventing drag events
- Test in a different browser (some browsers have restrictions)

### Upload Progress Not Updating

**Problem**: Progress bar stays at 0% or doesn't move.

**Solutions**:
- Ensure your upload service reports progress: `reportProgress: true`
- Call `updateFileStatus()` with progress values
- Check that you're using `HttpEventType.UploadProgress`
- Verify the file ID matches between selection and status update

### Files Not Displaying After Page Reload

**Problem**: Previously uploaded files don't show after refresh.

**Solutions**:
- Use two-way binding: `[(files)]="uploadedFiles"`
- Load existing files in `ngOnInit()`
- Ensure file data includes all required properties
- Set `status: FileStatus.SUCCESS` for existing files

### Styling Issues in RTL Mode

**Problem**: Layout breaks or looks incorrect in RTL.

**Solutions**:
- Ensure parent container has `dir="rtl"` attribute
- Check for hardcoded left/right CSS properties
- Use logical properties (`margin-inline-start` instead of `margin-left`)
- Test with Arabic text to verify alignment

### Memory Issues with Large Files

**Problem**: Browser becomes slow or crashes with large files.

**Solutions**:
- Set appropriate `maxFileSize` limit (recommended: 10MB for web)
- Implement chunked upload for files > 10MB
- Clear file references after upload completion
- Use `clearFiles()` method when files are no longer needed

### TypeScript Errors

**Problem**: Import errors or type mismatches.

**Solutions**:
```typescript
// Correct imports
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { FileUploadItem, FileStatus, ValidationError } from '@shared/file-upload/models/file-upload.models';
import { formatFileSize, generateUUID } from '@shared/file-upload/utils/file-upload.utils';
```

### Component Not Found

**Problem**: `Can't resolve '@shared/file-upload/file-upload.component'`

**Solutions**:
- Verify the component exists at `src/shared/file-upload/`
- Check TypeScript path mappings in `tsconfig.json`
- Ensure the component is exported from the shared module
- Try restarting the development server

### Readonly Mode Not Working

**Problem**: Upload zone still visible in readonly mode.

**Solutions**:
- Verify `[readonly]="true"` is set correctly
- Check that the property is not being overridden by parent component
- Ensure you're using the latest version of the component
- Check browser console for binding errors

### Download Not Working

**Problem**: Download button doesn't trigger file download.

**Solutions**:
- Ensure files have `attachmentId` property set
- Verify FileUploadService is properly configured
- Check network tab for API errors
- Ensure download service endpoint is correct
- Verify file exists on server with the given attachment ID

### Existing Files Not Loading in Edit Mode

**Problem**: Files don't appear when editing a form.

**Solutions**:
- Ensure form control value is an array of attachment IDs (strings)
- Verify attachment IDs are valid and exist on server
- Check that `formControlName` is correctly bound
- Use `patchValue()` after form initialization
- Check browser console for API errors
- Verify FileUploadService.downloadMultiple() is working

### Download Shows Wrong File Name

**Problem**: Downloaded file has incorrect name or extension.

**Solutions**:
- Ensure server returns correct `name` in download response
- Verify `mimeType` matches file extension
- Check that file metadata is correctly stored on server
- Ensure no special characters in file name causing issues

### Form Control Not Syncing

**Problem**: Form control value doesn't update when files are added/removed.

**Solutions**:
- Use `formControlName` directive for automatic sync
- Call `getUploadedAttachmentIds()` after file operations
- Manually update form control in event handlers
- Ensure `autoUpload` is enabled for automatic attachment ID tracking
- Check that file has `attachmentId` property after upload

## Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 90+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Safari | 14+ | ✅ Full |
| Edge | 90+ | ✅ Full |
| Mobile Safari | 14+ | ✅ Full |
| Chrome Mobile | 90+ | ✅ Full |

**Required APIs**:
- File API
- Drag and Drop API
- FormData API

## Performance Tips

1. **Limit File Count**: Set reasonable `maxFileCount` to prevent UI slowdown
2. **File Size Limits**: Keep `maxFileSize` under 10MB for web uploads
3. **Lazy Loading**: Load file previews only when needed
4. **Cleanup**: Call `clearFiles()` when files are no longer needed
5. **Debouncing**: Component already debounces drag events
6. **Change Detection**: Component uses OnPush strategy for better performance

## Common Integration Patterns

### Pattern 1: Create Form with File Upload

```typescript
export class CreateDocumentComponent {
  form = this.fb.group({
    title: ['', Validators.required],
    attachmentIds: [[]]
  });

  constructor(private fb: FormBuilder) {}

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    const currentIds = this.form.get('attachmentIds')?.value || [];
    this.form.patchValue({
      attachmentIds: [...currentIds, event.response.id]
    });
  }

  submit() {
    if (this.form.valid) {
      this.documentService.create(this.form.value).subscribe();
    }
  }
}
```

### Pattern 2: Edit Form with Existing Files

```typescript
export class EditDocumentComponent implements OnInit {
  form = this.fb.group({
    title: ['', Validators.required],
    attachmentIds: [[]]
  });

  ngOnInit() {
    this.documentService.getDocument(this.id).subscribe(doc => {
      this.form.patchValue({
        title: doc.title,
        attachmentIds: doc.attachmentIds  // Auto-loads files
      });
    });
  }

  onFileRemoved(file: FileUploadItem) {
    const currentIds = this.form.get('attachmentIds')?.value || [];
    this.form.patchValue({
      attachmentIds: currentIds.filter((id: string) => id !== file.attachmentId)
    });
  }
}
```

### Pattern 3: View-Only Document with Downloads

```typescript
export class ViewDocumentComponent implements OnInit {
  files: FileUploadItem[] = [];

  ngOnInit() {
    this.documentService.getDocument(this.id).subscribe(doc => {
      // Load file metadata
      this.fileService.getFileMetadata(doc.attachmentIds).subscribe(metadata => {
        this.files = metadata.map(m => ({
          id: m.id,
          file: null,
          name: m.name,
          size: m.size,
          sizeFormatted: formatFileSize(m.size),
          type: m.mimeType,
          status: FileStatus.SUCCESS,
          progress: 100,
          attachmentId: m.id
        }));
      });
    });
  }
}
```

```html
<app-file-upload
  [readonly]="true"
  [files]="files">
</app-file-upload>
```

### Pattern 4: Conditional Readonly Based on Permissions

```typescript
export class DocumentComponent {
  canEdit$ = this.authService.hasPermission('EDIT_DOCUMENTS');
  
  form = this.fb.group({
    attachmentIds: [[]]
  });
}
```

```html
<app-file-upload
  [readonly]="!(canEdit$ | async)"
  [enableDownload]="true"
  formControlName="attachmentIds">
</app-file-upload>
```

### Pattern 5: Mixed Mode - View Existing, Add New

```typescript
export class MixedModeComponent {
  @ViewChild(FileUploadComponent) fileUpload!: FileUploadComponent;
  
  form = this.fb.group({
    existingAttachmentIds: [[]],
    newAttachmentIds: [[]]
  });

  ngOnInit() {
    // Load existing files
    this.form.patchValue({
      existingAttachmentIds: this.document.attachmentIds
    });
  }

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }) {
    const newIds = this.form.get('newAttachmentIds')?.value || [];
    this.form.patchValue({
      newAttachmentIds: [...newIds, event.response.id]
    });
  }

  submit() {
    const allAttachmentIds = [
      ...this.form.value.existingAttachmentIds,
      ...this.form.value.newAttachmentIds
    ];
    
    this.documentService.update(this.id, {
      ...this.form.value,
      attachmentIds: allAttachmentIds
    }).subscribe();
  }
}
```

## Best Practices

### 1. Always Handle Download Errors

```typescript
onDownloadError(event: { file: FileUploadItem; error: any }) {
  // Log for debugging
  console.error('Download failed:', event.file.name, event.error);
  
  // Show user-friendly message
  this.toastService.error(`Unable to download ${event.file.name}. Please try again.`);
  
  // Optional: Track analytics
  this.analyticsService.trackError('file_download_failed', {
    fileName: event.file.name,
    error: event.error
  });
}
```

### 2. Validate Attachment IDs Before Loading

```typescript
loadDocument() {
  this.documentService.getDocument(this.id).subscribe(doc => {
    // Validate attachment IDs
    const validIds = doc.attachmentIds.filter(id => 
      typeof id === 'string' && id.length > 0
    );
    
    if (validIds.length !== doc.attachmentIds.length) {
      console.warn('Some attachment IDs were invalid and filtered out');
    }
    
    this.form.patchValue({ attachmentIds: validIds });
  });
}
```

### 3. Provide Loading States

```typescript
export class DocumentComponent {
  isLoadingFiles = false;
  
  ngOnInit() {
    this.isLoadingFiles = true;
    this.documentService.getDocument(this.id).subscribe({
      next: (doc) => {
        this.form.patchValue({ attachmentIds: doc.attachmentIds });
        this.isLoadingFiles = false;
      },
      error: () => {
        this.isLoadingFiles = false;
        this.toastService.error('Failed to load files');
      }
    });
  }
}
```

```html
<div *ngIf="isLoadingFiles" class="loading">Loading files...</div>
<app-file-upload
  *ngIf="!isLoadingFiles"
  formControlName="attachmentIds">
</app-file-upload>
```

### 4. Respect File Count Limits in Edit Mode

```typescript
export class EditComponent {
  maxFiles = 5;
  
  get remainingFileSlots(): number {
    const currentCount = this.fileUpload?.files?.length || 0;
    return Math.max(0, this.maxFiles - currentCount);
  }
  
  get canAddMoreFiles(): boolean {
    return this.remainingFileSlots > 0;
  }
}
```

```html
<app-file-upload
  [maxFileCount]="maxFiles"
  formControlName="attachmentIds">
</app-file-upload>

<p class="file-count-info">
  {{ remainingFileSlots }} of {{ maxFiles }} slots available
</p>
```

### 5. Clean Up on Component Destroy

```typescript
export class DocumentComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  
  ngOnInit() {
    this.form.get('attachmentIds')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(ids => {
      });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

## Migration Guide

### Upgrading from Previous Version

If you're upgrading from a version without readonly/download support:

**Before:**
```html
<app-file-upload
  [autoUpload]="true"
  formControlName="files">
</app-file-upload>
```

**After (with edit mode support):**
```html
<app-file-upload
  [autoUpload]="true"
  [enableDownload]="true"
  formControlName="attachmentIds">
</app-file-upload>
```

**Key Changes:**
1. Form control now expects attachment IDs (string[]) instead of File objects
2. Component automatically loads files from attachment IDs
3. Use `getUploadedAttachmentIds()` to get current attachment IDs
4. Enable `enableDownload` to show download buttons

## Examples Repository

For more examples, check the component's usage in:
- `src/features/pages/exhibition/consumptive/consumptive-event-attachments/`
- `src/features/pages/meeting/workshop/steps/license-type-step/` (Edit mode example)

## Contributing

When modifying the component:
1. Update this README with any API changes
2. Add tests for new functionality
3. Ensure RTL support is maintained
4. Verify accessibility compliance
5. Test in all supported browsers
6. Test readonly mode and download functionality
7. Verify edit mode integration with reactive forms

## License

Internal use only - Part of the application's shared component library.
