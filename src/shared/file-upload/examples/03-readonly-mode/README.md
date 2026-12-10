# Readonly Mode

## Overview

This example demonstrates the FileUploadComponent in readonly mode, where files are displayed for viewing and downloading only. In readonly mode, the upload zone is hidden, remove buttons are disabled, and users can only view file information and download files. This pattern is essential for scenarios where users need to access previously uploaded files without the ability to modify them.

## Use Case

Use this pattern when you need:
- View-only access to uploaded files
- File download functionality without upload/remove capabilities
- Display of attachments in completed forms or records
- Read-only document viewers
- Permission-based file access (users without edit rights)
- Audit trails where files should not be modified
- Archive or historical record views

**Real-world scenarios:**
- Viewing attachments in a submitted application or form
- Displaying supporting documents in an approval workflow
- Showing files to users with read-only permissions
- Archive systems where historical files must remain unchanged
- Public document libraries or file galleries
- Compliance records that require immutable file storage
- Invoice or receipt viewing in accounting systems

## Key Features

- **Readonly Mode**: Upload zone and remove buttons are hidden
- **Download Functionality**: Each file has a download button to fetch from server
- **File Loading**: Automatically loads existing files from attachment IDs
- **Download Events**: Track download started, complete, and error events
- **Error Handling**: Gracefully handles download failures with user-friendly messages
- **File Information Display**: Shows file name, size, and type
- **Loading States**: Download buttons show loading spinner during download
- **Accessibility**: Full keyboard navigation and screen reader support
- **Statistics Tracking**: Monitor download success rates and activity

## Implementation

### TypeScript Component

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem } from '../../index';

@Component({
  selector: 'app-readonly-mode',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './readonly-mode.component.html',
  styleUrl: './readonly-mode.component.scss'
})
export class ReadonlyModeComponent implements OnInit {
  // Array to store files loaded from the server
  existingFiles: FileUploadItem[] = [];

  // Mock attachment IDs (in real app, these come from API/route/form)
  mockAttachmentIds: string[] = [
    'att_1234567890abcdef',
    'att_0987654321fedcba',
    'att_abcdef1234567890'
  ];

  // Track download statistics
  downloadStats = {
    total: 0,
    successful: 0,
    failed: 0,
    inProgress: 0
  };

  // Store download error messages
  downloadErrors: Array<{ fileName: string; message: string }> = [];

  ngOnInit(): void {
    // Load files when component initializes
    // In real app, fetch attachment IDs from API/route/form
    this.loadFiles();
  }

  private loadFiles(): void {
    // The FileUploadComponent will automatically load files
    // when attachment IDs are provided
  }

  // Handle download started event
  onDownloadStarted(file: FileUploadItem): void {
    this.downloadStats.inProgress++;
    this.downloadStats.total++;
    
    // Show loading indicator, log analytics, etc.
  }

  // Handle download complete event
  onDownloadComplete(file: FileUploadItem): void {
    this.downloadStats.successful++;
    this.downloadStats.inProgress--;
    
    // Show success notification, log analytics, etc.
  }

  // Handle download error event
  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Download error:', event);
    this.downloadStats.failed++;
    this.downloadStats.inProgress--;
    
    // Extract and display error message
    const errorMessage = event.error?.error?.message || 
                        event.error?.message || 
                        'فشل تنزيل الملف. يرجى المحاولة مرة أخرى.';
    
    this.downloadErrors.push({
      fileName: event.file.name,
      message: errorMessage
    });
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
      this.dismissError(event.file.name);
    }, 10000);
  }

  dismissError(fileName: string): void {
    this.downloadErrors = this.downloadErrors.filter(e => e.fileName !== fileName);
  }

  hasActiveDownloads(): boolean {
    return this.downloadStats.inProgress > 0;
  }

  getDownloadSuccessRate(): number {
    if (this.downloadStats.total === 0) return 0;
    return Math.round((this.downloadStats.successful / this.downloadStats.total) * 100);
  }
}
```

### HTML Template

```html
<div class="readonly-mode-example">
  <h2>Readonly Mode Example</h2>
  
  <p class="description">
    Files are displayed for viewing and downloading only, 
    without the ability to upload new files or remove existing ones.
  </p>

  <!-- FileUploadComponent in readonly mode -->
  <app-file-upload
    [readonly]="true"
    [enableDownload]="true"
    [showFileSizeInReadonly]="true"
    [(files)]="existingFiles"
    (downloadStarted)="onDownloadStarted($event)"
    (downloadComplete)="onDownloadComplete($event)"
    (downloadError)="onDownloadError($event)">
  </app-file-upload>

  <!-- Download Statistics -->
  <div class="download-stats" *ngIf="downloadStats.total > 0">
    <h3>Download Statistics</h3>
    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-label">Total Downloads:</span>
        <span class="stat-value">{{ downloadStats.total }}</span>
      </div>
      <div class="stat-item success">
        <span class="stat-label">Successful:</span>
        <span class="stat-value">{{ downloadStats.successful }}</span>
      </div>
      <div class="stat-item error" *ngIf="downloadStats.failed > 0">
        <span class="stat-label">Failed:</span>
        <span class="stat-value">{{ downloadStats.failed }}</span>
      </div>
      <div class="stat-item" *ngIf="downloadStats.total > 0">
        <span class="stat-label">Success Rate:</span>
        <span class="stat-value">{{ getDownloadSuccessRate() }}%</span>
      </div>
    </div>
  </div>

  <!-- Download Error Messages -->
  <div class="download-errors" *ngIf="downloadErrors.length > 0">
    <h3>Download Errors</h3>
    <div class="error-list">
      <div class="error-item" *ngFor="let error of downloadErrors">
        <div class="error-content">
          <strong>{{ error.fileName }}</strong>
          <p>{{ error.message }}</p>
        </div>
        <button 
          class="dismiss-button" 
          (click)="dismissError(error.fileName)">
          ×
        </button>
      </div>
    </div>
  </div>
</div>
```

## How to Use

### Step 1: Import Required Dependencies

```typescript
import { 
  FileUploadComponent, 
  FileUploadItem 
} from '@shared/file-upload';
```

### Step 2: Add Component to Imports

Since FileUploadComponent is standalone, add it directly to your component's imports array:

```typescript
@Component({
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent  // Add here
  ],
  // ...
})
```

### Step 3: Add Component to Template in Readonly Mode

```html
<app-file-upload
  [readonly]="true"
  [enableDownload]="true"
  [(files)]="existingFiles"
  (downloadStarted)="onDownloadStarted($event)"
  (downloadComplete)="onDownloadComplete($event)"
  (downloadError)="onDownloadError($event)">
</app-file-upload>
```

### Step 4: Load Existing Files from Attachment IDs

```typescript
export class YourComponent implements OnInit {
  existingFiles: FileUploadItem[] = [];
  attachmentIds: string[] = [];  // From API, route, or form

  ngOnInit(): void {
    // Fetch attachment IDs from your data source
    this.loadRecord();
  }

  loadRecord(): void {
    this.apiService.getRecord(this.recordId).subscribe(record => {
      this.attachmentIds = record.attachmentIds;
      
      // The component will automatically load files when
      // you use it with readonly mode and provide attachment IDs
    });
  }

  onDownloadComplete(file: FileUploadItem): void {
    // Handle successful download
    this.toastService.success(`Downloaded ${file.name}`);
  }

  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    // Handle download failure
    this.toastService.error(`Failed to download ${event.file.name}`);
  }
}
```

## Configuration Options

### Input Properties Used

| Property | Value | Description |
|----------|-------|-------------|
| `readonly` | `true` | Enables readonly mode (hides upload zone and remove buttons) |
| `enableDownload` | `true` | Shows download buttons for each file (defaults to true in readonly mode) |
| `showFileSizeInReadonly` | `true` | Displays file size information (optional, defaults to true) |
| `files` | `FileUploadItem[]` | Two-way binding for file list |

### Events Used

| Event | Type | Description |
|-------|------|-------------|
| `downloadStarted` | `FileUploadItem` | Emitted when a file download is initiated |
| `downloadComplete` | `FileUploadItem` | Emitted when a file download completes successfully |
| `downloadError` | `{ file, error }` | Emitted when a file download fails |

### Properties Not Available in Readonly Mode

The following inputs have no effect when `readonly` is `true`:
- `autoUpload` - No uploads allowed in readonly mode
- `multiple` - No file selection in readonly mode
- `maxFileCount` - No uploads allowed
- `acceptedFileTypes` - No validation needed
- `maxFileSize` - No validation needed
- `enableDragDrop` - No drag-and-drop in readonly mode

The following events are not emitted in readonly mode:
- `filesSelected` - No file selection allowed
- `fileRemoved` - No file removal allowed
- `validationError` - No validation occurs
- `uploadComplete` - No uploads occur
- `uploadError` - No uploads occur

## What Happens When

### Component Initializes
1. Component loads with readonly mode enabled
2. If attachment IDs are provided, files are loaded from server
3. File metadata (name, size, type) is fetched via API
4. Files are displayed in the list with download buttons
5. No upload zone or remove buttons are shown

### User Clicks Download Button
1. `downloadStarted` event is emitted
2. Download button shows loading spinner
3. File is fetched from server using attachment ID
4. Browser download is triggered automatically
5. `downloadComplete` event is emitted on success
6. Loading spinner is removed

### Download Fails
1. `downloadError` event is emitted with error details
2. Error message is displayed to the user
3. Loading spinner is removed from download button
4. User can retry download by clicking button again
5. Error is logged for debugging

### Loading Existing Files

The component provides a `loadExistingFiles()` method that fetches file metadata from the server:

```typescript
// Method 1: Using ViewChild
@ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

loadFiles(): void {
  const attachmentIds = ['att_123', 'att_456', 'att_789'];
  this.fileUploadComponent.loadExistingFiles(attachmentIds);
}

// Method 2: Using ControlValueAccessor (with forms)
this.form.patchValue({
  attachmentIds: ['att_123', 'att_456', 'att_789']
});
// Component automatically loads files when form value is set
```

The `loadExistingFiles()` method:
1. Accepts an array of attachment IDs
2. Calls the backend API to fetch file metadata
3. Creates `FileUploadItem` objects with status `SUCCESS`
4. Populates the files array
5. Displays files in the readonly list

## Download Functionality

### How Downloads Work

When a user clicks the download button:

1. **Initiate Download**: Component calls `FileUploadService.downloadSingle(attachmentId)`
2. **Fetch File**: Backend returns file metadata and base64-encoded content
3. **Trigger Browser Download**: Component converts base64 to blob and triggers download
4. **Update UI**: Loading spinner is shown during download, removed on completion

### Download Response Format

The backend should return:

```typescript
interface FileDownloadResponse {
  name: string;        // Original file name
  mimeType: string;    // MIME type (e.g., "application/pdf")
  stream: string;      // Base64-encoded file content
}
```

### Handling Download Errors

Common download error scenarios and how to handle them:

```typescript
onDownloadError(event: { file: FileUploadItem; error: any }): void {
  const error = event.error;
  
  // File not found (404)
  if (error.status === 404) {
    this.showError(`File ${event.file.name} no longer exists on the server`);
    // Optionally remove from list
    this.removeFileFromList(event.file);
  }
  
  // Unauthorized (401/403)
  else if (error.status === 401 || error.status === 403) {
    this.showError(`You don't have permission to download ${event.file.name}`);
    // Redirect to login or show permission error
  }
  
  // Server error (500)
  else if (error.status >= 500) {
    this.showError(`Server error while downloading ${event.file.name}. Please try again later.`);
    // Provide retry option
  }
  
  // Network error
  else if (error.status === 0) {
    this.showError(`Network error. Please check your connection and try again.`);
    // Provide retry option
  }
  
  // Other errors
  else {
    const message = error.error?.message || 'Unknown error occurred';
    this.showError(`Failed to download ${event.file.name}: ${message}`);
  }
}
```

## Common Patterns

### Load Files from API Response

```typescript
export class DocumentViewerComponent implements OnInit {
  existingFiles: FileUploadItem[] = [];

  ngOnInit(): void {
    this.loadDocument();
  }

  loadDocument(): void {
    this.documentService.getDocument(this.documentId).subscribe({
      next: (document) => {
        // Document has attachmentIds array
        if (document.attachmentIds && document.attachmentIds.length > 0) {
          // Component will automatically load files
          // when we use readonly mode with attachment IDs
          this.fileUploadComponent.loadExistingFiles(document.attachmentIds);
        }
      },
      error: (error) => {
        this.toastService.error('Failed to load document');
      }
    });
  }
}
```

### Track Download Activity

```typescript
export class ReadonlyFilesComponent {
  downloadHistory: Array<{
    fileName: string;
    timestamp: Date;
    success: boolean;
  }> = [];

  onDownloadComplete(file: FileUploadItem): void {
    // Log successful download
    this.downloadHistory.push({
      fileName: file.name,
      timestamp: new Date(),
      success: true
    });
    
    // Send analytics event
    this.analyticsService.trackEvent('file_download', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size
    });
  }

  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    // Log failed download
    this.downloadHistory.push({
      fileName: event.file.name,
      timestamp: new Date(),
      success: false
    });
    
    // Send error analytics
    this.analyticsService.trackError('file_download_failed', {
      fileName: event.file.name,
      errorCode: event.error.status
    });
  }
}
```

### Show Download Progress for Large Files

```typescript
export class ReadonlyFilesComponent {
  downloadProgress: Map<string, number> = new Map();

  onDownloadStarted(file: FileUploadItem): void {
    // Initialize progress tracking
    this.downloadProgress.set(file.id, 0);
    
    // Show loading indicator
    this.showLoadingIndicator(`Downloading ${file.name}...`);
  }

  onDownloadComplete(file: FileUploadItem): void {
    // Complete progress
    this.downloadProgress.set(file.id, 100);
    
    // Hide loading indicator
    this.hideLoadingIndicator();
    
    // Show success message
    this.toastService.success(`Downloaded ${file.name}`);
    
    // Clean up progress tracking
    setTimeout(() => {
      this.downloadProgress.delete(file.id);
    }, 2000);
  }
}
```

### Provide Retry Option for Failed Downloads

```typescript
export class ReadonlyFilesComponent {
  @ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;
  
  failedDownloads: FileUploadItem[] = [];

  onDownloadError(event: { file: FileUploadItem; error: any }): void {
    // Add to failed downloads list
    if (!this.failedDownloads.find(f => f.id === event.file.id)) {
      this.failedDownloads.push(event.file);
    }
    
    // Show error with retry option
    this.toastService.error(
      `Failed to download ${event.file.name}`,
      {
        action: 'Retry',
        onAction: () => this.retryDownload(event.file)
      }
    );
  }

  retryDownload(file: FileUploadItem): void {
    // Retry the download
    this.fileUploadComponent.downloadFile(file);
    
    // Remove from failed list if retry succeeds
    this.failedDownloads = this.failedDownloads.filter(f => f.id !== file.id);
  }

  retryAllFailedDownloads(): void {
    this.failedDownloads.forEach(file => {
      this.fileUploadComponent.downloadFile(file);
    });
    
    this.failedDownloads = [];
  }
}
```

### Integrate with Permission System

```typescript
export class ReadonlyFilesComponent implements OnInit {
  canDownload: boolean = false;
  existingFiles: FileUploadItem[] = [];

  ngOnInit(): void {
    // Check download permission
    this.checkPermissions();
    this.loadFiles();
  }

  checkPermissions(): void {
    this.permissionService.hasPermission('DOWNLOAD_FILES').subscribe(
      hasPermission => {
        this.canDownload = hasPermission;
      }
    );
  }

  onDownloadStarted(file: FileUploadItem): void {
    // Double-check permission before download
    if (!this.canDownload) {
      this.toastService.error('You do not have permission to download files');
      return;
    }
    
    // Log download attempt for audit
    this.auditService.logDownload(file.name, this.currentUser.id);
  }
}
```

```html
<app-file-upload
  [readonly]="true"
  [enableDownload]="canDownload"
  [(files)]="existingFiles"
  (downloadStarted)="onDownloadStarted($event)"
  (downloadComplete)="onDownloadComplete($event)"
  (downloadError)="onDownloadError($event)">
</app-file-upload>

<p *ngIf="!canDownload" class="permission-message">
  You do not have permission to download these files.
</p>
```

## Error Handling Best Practices

### 1. User-Friendly Error Messages

```typescript
onDownloadError(event: { file: FileUploadItem; error: any }): void {
  let userMessage: string;
  
  // Translate technical errors to user-friendly messages
  switch (event.error.status) {
    case 404:
      userMessage = `The file "${event.file.name}" is no longer available.`;
      break;
    case 403:
      userMessage = `You don't have permission to download "${event.file.name}".`;
      break;
    case 500:
      userMessage = `Server error. Please try again later.`;
      break;
    case 0:
      userMessage = `Network error. Please check your internet connection.`;
      break;
    default:
      userMessage = `Failed to download "${event.file.name}". Please try again.`;
  }
  
  this.toastService.error(userMessage);
}
```

### 2. Automatic Retry with Exponential Backoff

```typescript
private retryAttempts: Map<string, number> = new Map();
private readonly MAX_RETRIES = 3;

onDownloadError(event: { file: FileUploadItem; error: any }): void {
  const attempts = this.retryAttempts.get(event.file.id) || 0;
  
  // Only retry for network errors or server errors
  const shouldRetry = event.error.status === 0 || event.error.status >= 500;
  
  if (shouldRetry && attempts < this.MAX_RETRIES) {
    // Exponential backoff: 1s, 2s, 4s
    const delay = Math.pow(2, attempts) * 1000;
    
    this.retryAttempts.set(event.file.id, attempts + 1);
    
    setTimeout(() => {
      this.fileUploadComponent.downloadFile(event.file);
    }, delay);
    
    this.toastService.info(`Retrying download (attempt ${attempts + 1}/${this.MAX_RETRIES})...`);
  } else {
    // Max retries reached or non-retryable error
    this.retryAttempts.delete(event.file.id);
    this.showFinalError(event);
  }
}
```

### 3. Graceful Degradation

```typescript
onDownloadError(event: { file: FileUploadItem; error: any }): void {
  // If download fails, offer alternative actions
  const actions = [];
  
  // Offer to copy file ID for support
  actions.push({
    label: 'Copy File ID',
    action: () => this.copyToClipboard(event.file.attachmentId)
  });
  
  // Offer to contact support
  actions.push({
    label: 'Contact Support',
    action: () => this.openSupportDialog(event.file)
  });
  
  // Show error with actions
  this.toastService.error(
    `Failed to download ${event.file.name}`,
    { actions }
  );
}
```

### 4. Logging and Monitoring

```typescript
onDownloadError(event: { file: FileUploadItem; error: any }): void {
  // Log error for monitoring and debugging
  this.errorLogger.logError({
    type: 'FILE_DOWNLOAD_ERROR',
    fileName: event.file.name,
    attachmentId: event.file.attachmentId,
    errorStatus: event.error.status,
    errorMessage: event.error.message,
    timestamp: new Date(),
    userId: this.currentUser.id,
    userAgent: navigator.userAgent
  });
  
  // Send to monitoring service
  this.monitoringService.trackError('file_download_failed', {
    fileName: event.file.name,
    errorCode: event.error.status
  });
}
```

## Troubleshooting

### Files Not Loading

**Problem**: Component is in readonly mode but no files are displayed.

**Solution**: Make sure you're loading files from attachment IDs:

```typescript
// Method 1: Using ViewChild
@ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

ngOnInit(): void {
  const attachmentIds = ['att_123', 'att_456'];
  this.fileUploadComponent.loadExistingFiles(attachmentIds);
}

// Method 2: Using form control (if integrated with forms)
this.form.patchValue({
  attachmentIds: ['att_123', 'att_456']
});
```

### Download Button Not Showing

**Problem**: Files are displayed but download buttons are not visible.

**Solution**: Make sure `enableDownload` is set to `true`:

```html
<app-file-upload
  [readonly]="true"
  [enableDownload]="true"
  [(files)]="existingFiles">
</app-file-upload>
```

Note: In readonly mode, `enableDownload` defaults to `true`, but you can explicitly set it to be sure.

### Download Fails with 404 Error

**Problem**: Download button is clicked but returns 404 (file not found).

**Solution**: This usually means:
1. The attachment ID is invalid or the file was deleted from the server
2. The backend endpoint is not configured correctly
3. The file storage location has changed

Check:
- Verify the attachment ID exists in your database
- Check the backend download endpoint is working
- Verify file storage is accessible
- Check server logs for more details

### Download Fails with CORS Error

**Problem**: Download fails with CORS (Cross-Origin Resource Sharing) error.

**Solution**: Configure your backend to allow CORS for the download endpoint:

```typescript
// Backend (Express.js example)
app.use('/api/files/download', cors({
  origin: 'http://localhost:4200',  // Your frontend URL
  credentials: true
}));
```

### Files Load But Show Wrong Information

**Problem**: Files load but display incorrect names, sizes, or types.

**Solution**: Verify your backend returns the correct metadata:

```typescript
// Backend should return:
{
  name: "document.pdf",           // Correct file name
  mimeType: "application/pdf",    // Correct MIME type
  stream: "base64EncodedContent"  // Base64 file content
}
```

### Download Triggers But File Doesn't Save

**Problem**: Download appears to work but file doesn't save to disk.

**Solution**: This is usually a browser issue. Check:
1. Browser download settings (downloads might be blocked)
2. Disk space availability
3. File name contains invalid characters
4. Browser security settings

### Want to Show Upload Zone in Some Cases

**Problem**: Need to toggle between readonly and edit modes.

**Solution**: Use a conditional readonly flag. See the [Conditional Readonly Example](../08-conditional-readonly/README.md):

```typescript
canEdit: boolean = false;

ngOnInit(): void {
  this.permissionService.hasPermission('EDIT_FILES').subscribe(
    hasPermission => {
      this.canEdit = hasPermission;
    }
  );
}
```

```html
<app-file-upload
  [readonly]="!canEdit"
  [enableDownload]="true"
  [(files)]="files">
</app-file-upload>
```

## Performance Considerations

### Large File Downloads

For large files (>50MB):
- Show download progress indicator
- Implement download cancellation
- Consider chunked downloads for very large files
- Provide estimated download time

```typescript
onDownloadStarted(file: FileUploadItem): void {
  if (file.size > 50 * 1024 * 1024) {  // 50MB
    const estimatedSeconds = Math.round(file.size / (1024 * 1024));
    this.toastService.info(
      `Downloading large file. Estimated time: ~${estimatedSeconds} seconds`
    );
  }
}
```

### Many Files in List

When displaying many files (>100):
- Consider implementing virtual scrolling
- Lazy load file metadata
- Paginate the file list
- Provide search/filter functionality

```typescript
// Example: Lazy load files in batches
loadFilesInBatches(attachmentIds: string[]): void {
  const batchSize = 20;
  const batches = [];
  
  for (let i = 0; i < attachmentIds.length; i += batchSize) {
    batches.push(attachmentIds.slice(i, i + batchSize));
  }
  
  batches.forEach((batch, index) => {
    setTimeout(() => {
      this.fileUploadComponent.loadExistingFiles(batch);
    }, index * 100);  // Stagger requests
  });
}
```

### Memory Management

The component automatically manages memory, but for optimal performance:
- Clear files when navigating away
- Unsubscribe from download events in `ngOnDestroy`
- Avoid keeping large file objects in memory

```typescript
ngOnDestroy(): void {
  // Clear files to free memory
  this.existingFiles = [];
  
  // Component handles cleanup automatically
}
```

## Related Examples

- **[Basic Single Upload](../01-basic-single-upload/README.md)**: Learn the basics of file upload
- **[Multiple Auto Upload](../02-multiple-auto-upload/README.md)**: See automatic upload functionality
- **[Edit Mode Form](../04-edit-mode-form/README.md)**: Combine readonly with edit mode in forms
- **[Conditional Readonly](../08-conditional-readonly/README.md)**: Toggle between readonly and edit modes
- **[Custom Styling](../07-custom-styling/README.md)**: Customize the appearance of readonly mode

## Next Steps

Once you're comfortable with readonly mode, explore:

1. **[Edit Mode Form](../04-edit-mode-form/README.md)** - Integrate with Angular Reactive Forms
2. **[Conditional Readonly](../08-conditional-readonly/README.md)** - Implement permission-based access
3. **[Custom Styling](../07-custom-styling/README.md)** - Customize the visual appearance
