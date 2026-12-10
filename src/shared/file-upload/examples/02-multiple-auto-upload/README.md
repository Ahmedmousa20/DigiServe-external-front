# Multiple File Auto-Upload

## Overview

This example demonstrates the FileUploadComponent in auto-upload mode with multiple file selection. When auto-upload is enabled, files are automatically uploaded to the server immediately after selection, with real-time progress tracking for each file. This pattern is ideal for scenarios where you want a seamless upload experience without requiring users to click an "Upload" button.

## Use Case

Use this pattern when you need:
- Automatic file upload immediately after selection
- Multiple file uploads in a single operation
- Real-time progress tracking for each file
- Server-generated attachment IDs for uploaded files
- Automatic server cleanup when files are removed

**Real-world scenarios:**
- Document management systems where files should be uploaded immediately
- Image galleries where multiple photos are uploaded at once
- Attachment systems in email or messaging applications
- Form submissions that require file uploads before final submission
- Any scenario where you want to minimize user interaction steps

## Key Features

- **Auto-Upload Mode**: Files are automatically uploaded to the server after selection
- **Multiple File Selection**: Users can select and upload multiple files at once
- **Progress Tracking**: Real-time upload progress for each file
- **Event Handling**: React to upload success, errors, and completion
- **Attachment ID Retrieval**: Get server-generated IDs for uploaded files
- **Automatic Cleanup**: Files are deleted from server when removed from UI
- **Upload Statistics**: Track total, successful, failed, and in-progress uploads
- **Validation**: Built-in file type and size validation before upload

## Implementation

### TypeScript Component

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, FileUploadResponse, ValidationError } from '../../index';

@Component({
  selector: 'app-multiple-auto-upload',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './multiple-auto-upload.component.html',
  styleUrl: './multiple-auto-upload.component.scss'
})
export class MultipleAutoUploadComponent {
  // Array to store the uploaded files
  uploadedFiles: FileUploadItem[] = [];

  // Array to store successfully uploaded attachment IDs
  attachmentIds: string[] = [];

  // Track upload statistics
  uploadStats = {
    total: 0,
    successful: 0,
    failed: 0,
    inProgress: 0
  };

  // Handle upload complete event
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    console.log('Upload complete:', event);
    
    // Add the attachment ID to our array
    this.attachmentIds.push(event.response.id);
    
    // Update statistics
    this.uploadStats.successful++;
    this.uploadStats.inProgress--;
    
    // Store attachment ID, update form, show notification, etc.
  }

  // Handle upload error event
  onUploadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Upload error:', event);
    
    // Update statistics
    this.uploadStats.failed++;
    this.uploadStats.inProgress--;
    
    // Log error, show notification, provide retry options, etc.
  }

  // Handle files selected event
  onFilesSelected(files: File[]): void {
    
    // Update statistics
    this.uploadStats.total += files.length;
    this.uploadStats.inProgress += files.length;
    
    // Show loading indicator, disable form submission, etc.
  }

  // Handle validation errors
  onValidationError(error: ValidationError): void {
    console.error('Validation error:', error);
  }

  // Handle file removal event
  onFileRemoved(file: FileUploadItem): void {
    
    // Update statistics and application state
  }

  // Get all successfully uploaded attachment IDs
  getUploadedAttachmentIds(): string[] {
    return this.attachmentIds;
  }

  // Check if all uploads are complete
  areAllUploadsComplete(): boolean {
    return this.uploadStats.inProgress === 0 && this.uploadStats.total > 0;
  }
}
```

### HTML Template

```html
<div class="multiple-auto-upload-example">
  <h2>Multiple File Auto-Upload</h2>
  
  <!-- FileUploadComponent with auto-upload enabled -->
  <app-file-upload
    [autoUpload]="true"
    [multiple]="true"
    [maxFileCount]="5"
    [(files)]="uploadedFiles"
    (filesSelected)="onFilesSelected($event)"
    (uploadComplete)="onUploadComplete($event)"
    (uploadError)="onUploadError($event)"
    (validationError)="onValidationError($event)"
    (fileRemoved)="onFileRemoved($event)">
  </app-file-upload>

  <!-- Upload Statistics -->
  <div class="upload-stats" *ngIf="uploadStats.total > 0">
    <h3>Upload Statistics</h3>
    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-label">Total Files:</span>
        <span class="stat-value">{{ uploadStats.total }}</span>
      </div>
      <div class="stat-item success">
        <span class="stat-label">Successful:</span>
        <span class="stat-value">{{ uploadStats.successful }}</span>
      </div>
      <div class="stat-item error" *ngIf="uploadStats.failed > 0">
        <span class="stat-label">Failed:</span>
        <span class="stat-value">{{ uploadStats.failed }}</span>
      </div>
      <div class="stat-item progress" *ngIf="uploadStats.inProgress > 0">
        <span class="stat-label">In Progress:</span>
        <span class="stat-value">{{ uploadStats.inProgress }}</span>
      </div>
    </div>
  </div>

  <!-- Uploaded Attachment IDs -->
  <div class="attachment-ids" *ngIf="attachmentIds.length > 0">
    <h3>Uploaded Attachment IDs</h3>
    <div class="ids-list">
      <div class="id-item" *ngFor="let id of attachmentIds; let i = index">
        <span class="id-number">{{ i + 1 }}.</span>
        <code class="id-value">{{ id }}</code>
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
  FileUploadItem, 
  FileUploadResponse, 
  ValidationError 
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

### Step 3: Add Component to Template with Auto-Upload

```html
<app-file-upload
  [autoUpload]="true"
  [multiple]="true"
  [maxFileCount]="5"
  [(files)]="uploadedFiles"
  (uploadComplete)="onUploadComplete($event)"
  (uploadError)="onUploadError($event)">
</app-file-upload>
```

### Step 4: Handle Upload Events in Component

```typescript
export class YourComponent {
  uploadedFiles: FileUploadItem[] = [];
  attachmentIds: string[] = [];

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    // Store the attachment ID
    this.attachmentIds.push(event.response.id);
    
    // Update your application state
    // Show success notification
    // Enable form submission if all uploads complete
  }

  onUploadError(event: { file: FileUploadItem; error: any }): void {
    // Handle upload failure
    // Show error notification
    // Provide retry options
  }
}
```

## Configuration Options

### Input Properties Used

| Property | Value | Description |
|----------|-------|-------------|
| `autoUpload` | `true` | Enables automatic upload to server |
| `multiple` | `true` | Allows multiple file selection |
| `maxFileCount` | `5` | Maximum number of files allowed |
| `files` | `FileUploadItem[]` | Two-way binding for file list |

### Events Used

| Event | Type | Description |
|-------|------|-------------|
| `filesSelected` | `File[]` | Emitted when files are selected and validated |
| `uploadComplete` | `{ file, response }` | Emitted when a file upload succeeds |
| `uploadError` | `{ file, error }` | Emitted when a file upload fails |
| `validationError` | `ValidationError` | Emitted when validation fails |
| `fileRemoved` | `FileUploadItem` | Emitted when a file is removed |

### Default Validation Rules

The component uses these default validation rules:
- **Max File Size**: 10MB (10,485,760 bytes)
- **Accepted Types**: `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.png`, `.jpg`, `.jpeg`
- **Max File Count**: 5 (as configured in this example)

To customize these, see the [Custom Validation Example](../05-custom-validation/README.md).

## What Happens When

### User Selects Files
1. Files are validated against size, type, and count constraints
2. Valid files trigger `filesSelected` event
3. Component automatically starts uploading each file
4. Upload progress is tracked and displayed for each file
5. Invalid files trigger `validationError` event

### Upload Succeeds
1. File status changes from `uploading` to `success`
2. `uploadComplete` event is emitted with file and server response
3. Server-generated attachment ID is available in `response.id`
4. Progress bar shows 100% completion
5. File remains in the list with success indicator

### Upload Fails
1. File status changes from `uploading` to `error`
2. `uploadError` event is emitted with file and error details
3. Error message is displayed on the file item
4. File remains in the list with error indicator
5. User can remove the failed file and try again

### User Removes a File
1. If file was successfully uploaded, it's deleted from the server
2. File is removed from the `uploadedFiles` array
3. `fileRemoved` event is emitted
4. `filesChange` event is emitted for two-way binding
5. Upload statistics are updated

## Progress Tracking

The component automatically tracks upload progress for each file:

```typescript
// Progress is available in the FileUploadItem
interface FileUploadItem {
  id: string;
  name: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;  // 0-100
  // ... other properties
}

// Access progress in your component
this.uploadedFiles.forEach(file => {
  console.log(`${file.name}: ${file.progress}%`);
});
```

The component displays a progress bar for each file during upload, automatically updating as the upload progresses.

## Retrieving Attachment IDs

After files are uploaded, you can retrieve their attachment IDs in several ways:

### Method 1: Track in uploadComplete Event

```typescript
attachmentIds: string[] = [];

onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
  this.attachmentIds.push(event.response.id);
}
```

### Method 2: Use Component Method (with ViewChild)

```typescript
@ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

getAttachmentIds(): string[] {
  return this.fileUploadComponent.getUploadedAttachmentIds();
}
```

### Method 3: Filter Files Array

```typescript
getAttachmentIds(): string[] {
  return this.uploadedFiles
    .filter(f => f.status === 'success')
    .map(f => f.attachmentId)
    .filter(id => id !== undefined);
}
```

## Common Patterns

### Disable Form Submission Until Uploads Complete

```typescript
export class YourComponent {
  uploadStats = { total: 0, inProgress: 0 };

  get canSubmitForm(): boolean {
    return this.uploadStats.inProgress === 0 && this.uploadStats.total > 0;
  }

  onFilesSelected(files: File[]): void {
    this.uploadStats.total += files.length;
    this.uploadStats.inProgress += files.length;
  }

  onUploadComplete(): void {
    this.uploadStats.inProgress--;
  }

  onUploadError(): void {
    this.uploadStats.inProgress--;
  }
}
```

```html
<button [disabled]="!canSubmitForm">Submit Form</button>
```

### Show Upload Progress Summary

```typescript
get uploadProgress(): number {
  if (this.uploadedFiles.length === 0) return 0;
  
  const totalProgress = this.uploadedFiles.reduce((sum, file) => {
    return sum + file.progress;
  }, 0);
  
  return Math.round(totalProgress / this.uploadedFiles.length);
}
```

```html
<div class="overall-progress">
  <p>Overall Progress: {{ uploadProgress }}%</p>
  <progress [value]="uploadProgress" max="100"></progress>
</div>
```

### Handle Upload Errors with Retry

```typescript
failedFiles: FileUploadItem[] = [];

onUploadError(event: { file: FileUploadItem; error: any }): void {
  this.failedFiles.push(event.file);
  
  // Show error notification
  this.toastService.error(`Failed to upload ${event.file.name}`);
}

retryFailedUploads(): void {
  // Remove failed files and let user re-select them
  this.failedFiles.forEach(file => {
    this.fileUploadComponent.removeFile(file);
  });
  
  this.failedFiles = [];
  
  // Prompt user to select files again
  this.toastService.info('Please select the files again to retry upload');
}
```

### Submit Attachment IDs with Form

```typescript
submitForm(): void {
  const attachmentIds = this.getUploadedAttachmentIds();
  
  const formData = {
    title: this.form.value.title,
    description: this.form.value.description,
    attachmentIds: attachmentIds  // Include uploaded file IDs
  };
  
  this.apiService.submitForm(formData).subscribe({
    next: (response) => {
      this.toastService.success('Form submitted successfully');
    },
    error: (error) => {
      this.toastService.error('Failed to submit form');
    }
  });
}
```

## Troubleshooting

### Files Upload But No Attachment IDs

**Problem**: Files upload successfully but `attachmentIds` array is empty.

**Solution**: Make sure you're handling the `uploadComplete` event and extracting the ID:

```typescript
onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
  // Extract ID from response
  this.attachmentIds.push(event.response.id);
}
```

### Upload Progress Not Showing

**Problem**: Files upload but progress bars don't update.

**Solution**: The component handles progress automatically. If you're not seeing progress:
1. Check that `[autoUpload]="true"` is set
2. Verify the backend supports progress tracking
3. Check browser console for errors

### Files Upload Multiple Times

**Problem**: Same file uploads multiple times when selected.

**Solution**: This shouldn't happen in auto-upload mode. If it does:
1. Make sure you're not manually calling upload methods
2. Check that you're not triggering file selection multiple times
3. Verify you're not duplicating event handlers

### Upload Fails Silently

**Problem**: Files appear to upload but `uploadComplete` never fires.

**Solution**: Check the `uploadError` event:

```typescript
onUploadError(event: { file: FileUploadItem; error: any }): void {
  console.error('Upload failed:', event.error);
  
  // Check error details
  const errorMessage = event.error?.error?.message || 'Unknown error';
  console.error('Error message:', errorMessage);
}
```

Common causes:
- Backend endpoint not configured correctly
- CORS issues
- File size exceeds server limits
- Authentication/authorization issues

### Cannot Remove Uploaded Files

**Problem**: Remove button doesn't work or files reappear after removal.

**Solution**: In auto-upload mode, the component automatically deletes files from the server. If removal fails:
1. Check that the backend delete endpoint is working
2. Verify authentication tokens are valid
3. Check browser console for errors
4. The file will still be removed from UI even if server delete fails

### Max File Count Not Enforced

**Problem**: Can upload more files than `maxFileCount` allows.

**Solution**: The component enforces this limit. If you're seeing more files:
1. Verify `[maxFileCount]="5"` is set correctly
2. Check that you're not programmatically adding files
3. Make sure you're using the latest version of the component

## Performance Considerations

### Large File Uploads

For large files (>50MB), consider:
- Increasing the `maxFileSize` limit
- Implementing chunked uploads (requires backend support)
- Showing estimated time remaining
- Allowing upload cancellation

```typescript
// Example: Show estimated time for large files
onFilesSelected(files: File[]): void {
  files.forEach(file => {
    if (file.size > 50 * 1024 * 1024) {  // 50MB
      const estimatedSeconds = Math.round(file.size / (1024 * 1024));  // Rough estimate
      console.log(`Large file detected: ${file.name} (~${estimatedSeconds}s estimated)`);
    }
  });
}
```

### Many Files at Once

When uploading many files simultaneously:
- The component uploads all files in a single API call for efficiency
- Progress is tracked individually for each file
- Consider showing an overall progress indicator
- Provide clear feedback about upload status

### Memory Management

The component automatically manages file objects and cleans up when files are removed. For optimal performance:
- Remove files from the list after successful upload if they're no longer needed
- Clear the file list when navigating away from the page
- Use the `clearFiles()` method to reset the component

```typescript
ngOnDestroy(): void {
  // Clean up when component is destroyed
  this.fileUploadComponent?.clearFiles();
}
```

## Related Examples

- **[Basic Single Upload](../01-basic-single-upload/README.md)**: Learn the basics of file upload without auto-upload
- **[Manual Upload](../06-manual-upload/README.md)**: Implement custom upload logic with manual control
- **[Edit Mode Form](../04-edit-mode-form/README.md)**: Integrate auto-upload with Angular Reactive Forms
- **[Custom Validation](../05-custom-validation/README.md)**: Customize file type and size restrictions
- **[Readonly Mode](../03-readonly-mode/README.md)**: Display uploaded files in view-only mode

## Next Steps

Once you're comfortable with auto-upload mode, explore:

1. **[Edit Mode Form](../04-edit-mode-form/README.md)** - Integrate with Angular Reactive Forms
2. **[Custom Validation](../05-custom-validation/README.md)** - Restrict file types and sizes
3. **[Manual Upload](../06-manual-upload/README.md)** - Implement custom upload logic for advanced scenarios
