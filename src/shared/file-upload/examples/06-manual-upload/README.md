# Manual Upload Mode Example

## Overview

This example demonstrates manual upload mode where the parent component has complete control over the file upload process. Unlike auto-upload mode where the FileUploadComponent handles uploads automatically, manual mode gives you full flexibility to implement custom upload logic, error handling, and retry strategies.

## Use Case

Manual upload mode is ideal for scenarios where you need:

- **Custom Upload Endpoints**: Integration with non-standard APIs or custom authentication
- **Complex Upload Workflows**: Multi-step uploads, chunked uploads, or uploads with preprocessing
- **Advanced Error Handling**: Custom retry logic, exponential backoff, or user-driven retry
- **Progress Tracking**: Detailed progress monitoring with custom UI feedback
- **Upload Cancellation**: Ability to cancel ongoing uploads
- **Integration with Existing Services**: Use your own upload service instead of the built-in one

## Key Features

- ✅ Manual control over upload process via `filesSelected` event
- ✅ Custom upload service integration (mock service included)
- ✅ Real-time progress tracking using `updateFileStatus()`
- ✅ Upload cancellation with RxJS subjects
- ✅ Automatic retry logic with exponential backoff
- ✅ Manual retry option for failed uploads
- ✅ Comprehensive error handling
- ✅ Upload state tracking (pending, uploading, success, error)

## Implementation

### TypeScript Component

```typescript
import { Component, ViewChild } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { takeUntil, retry } from 'rxjs/operators';
import { FileUploadComponent, FileUploadItem, FileStatus } from '../../index';

@Component({
  selector: 'app-manual-upload',
  standalone: true,
  imports: [CommonModule, FileUploadComponent],
  templateUrl: './manual-upload.component.html'
})
export class ManualUploadComponent {
  // Reference to FileUploadComponent for calling updateFileStatus()
  @ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

  // Track uploaded files
  uploadedFiles: FileUploadItem[] = [];

  // Track upload cancellations
  private uploadCancellations = new Map<string, Subject<void>>();

  // Track retry attempts
  private retryAttempts = new Map<string, number>();
  private readonly MAX_RETRIES = 3;

  /**
   * Handle files selected event
   * This is where we implement custom upload logic
   */
  onFilesSelected(files: File[]): void {
    files.forEach(file => {
      const fileItem = this.uploadedFiles.find(f => f.file === file);
      if (fileItem) {
        this.uploadFile(fileItem, file);
      }
    });
  }

  /**
   * Upload a file with progress tracking
   */
  private uploadFile(fileItem: FileUploadItem, file: File): void {
    // Create cancellation subject
    const cancellation$ = new Subject<void>();
    this.uploadCancellations.set(fileItem.id, cancellation$);

    // Update status to uploading
    this.fileUploadComponent.updateFileStatus(
      fileItem.id, 
      FileStatus.UPLOADING, 
      0
    );

    // Call upload service
    this.uploadService.upload(file)
      .pipe(
        takeUntil(cancellation$),
        retry({
          count: this.MAX_RETRIES,
          delay: (error, retryCount) => {
            this.retryAttempts.set(fileItem.id, retryCount);
            return timer(Math.pow(2, retryCount - 1) * 1000);
          }
        })
      )
      .subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress) {
            // Update progress
            const progress = Math.round(100 * event.loaded / event.total!);
            this.fileUploadComponent.updateFileStatus(
              fileItem.id,
              FileStatus.UPLOADING,
              progress
            );
          } else if (event.type === HttpEventType.Response) {
            // Upload complete
            this.fileUploadComponent.updateFileStatus(
              fileItem.id,
              FileStatus.SUCCESS,
              100
            );
            this.uploadCancellations.delete(fileItem.id);
          }
        },
        error: (error) => {
          // Upload failed
          this.fileUploadComponent.updateFileStatus(
            fileItem.id,
            FileStatus.ERROR,
            0,
            error.message
          );
          this.uploadCancellations.delete(fileItem.id);
        }
      });
  }

  /**
   * Cancel an ongoing upload
   */
  cancelUpload(fileItem: FileUploadItem): void {
    const cancellation$ = this.uploadCancellations.get(fileItem.id);
    if (cancellation$) {
      cancellation$.next();
      cancellation$.complete();
      this.fileUploadComponent.updateFileStatus(
        fileItem.id,
        FileStatus.ERROR,
        0,
        'Upload cancelled'
      );
      this.uploadCancellations.delete(fileItem.id);
    }
  }

  /**
   * Retry a failed upload
   */
  retryUpload(fileItem: FileUploadItem): void {
    this.retryAttempts.delete(fileItem.id);
    if (fileItem.file) {
      this.uploadFile(fileItem, fileItem.file);
    }
  }
}
```

### HTML Template

```html
<div class="manual-upload-example">
  <!-- FileUploadComponent in manual mode -->
  <app-file-upload
    [autoUpload]="false"
    [multiple]="true"
    [maxFileCount]="5"
    [(files)]="uploadedFiles"
    (filesSelected)="onFilesSelected($event)"
    (fileRemoved)="onFileRemoved($event)"
    uploadZoneText="Select files for manual upload">
  </app-file-upload>

  <!-- Upload controls -->
  <div *ngFor="let file of uploadedFiles" class="file-control">
    <span>{{ file.name }} - {{ file.status }}</span>
    
    <!-- Cancel button -->
    <button 
      *ngIf="canCancelUpload(file)"
      (click)="cancelUpload(file)">
      Cancel
    </button>
    
    <!-- Retry button -->
    <button 
      *ngIf="canRetryUpload(file)"
      (click)="retryUpload(file)">
      Retry
    </button>
  </div>
</div>
```

## How to Use

### Step 1: Configure Manual Mode

Set `autoUpload` to `false` to enable manual mode:

```html
<app-file-upload
  [autoUpload]="false"
  (filesSelected)="onFilesSelected($event)">
</app-file-upload>
```

### Step 2: Handle Files Selected Event

Implement the `onFilesSelected()` handler to start your custom upload logic:

```typescript
onFilesSelected(files: File[]): void {
  files.forEach(file => {
    const fileItem = this.uploadedFiles.find(f => f.file === file);
    if (fileItem) {
      this.uploadFile(fileItem, file);
    }
  });
}
```

### Step 3: Implement Upload Logic

Create your upload method that:
1. Calls your upload service
2. Tracks progress
3. Updates file status

```typescript
private uploadFile(fileItem: FileUploadItem, file: File): void {
  this.uploadService.upload(file).subscribe({
    next: (event) => {
      if (event.type === HttpEventType.UploadProgress) {
        const progress = Math.round(100 * event.loaded / event.total!);
        this.fileUploadComponent.updateFileStatus(
          fileItem.id,
          FileStatus.UPLOADING,
          progress
        );
      }
    }
  });
}
```

### Step 4: Update File Status

Use `updateFileStatus()` to update the UI:

```typescript
// Update progress
this.fileUploadComponent.updateFileStatus(
  fileId,
  FileStatus.UPLOADING,
  progress
);

// Mark as success
this.fileUploadComponent.updateFileStatus(
  fileId,
  FileStatus.SUCCESS,
  100
);

// Mark as error
this.fileUploadComponent.updateFileStatus(
  fileId,
  FileStatus.ERROR,
  0,
  'Error message'
);
```

## Progress Tracking and Cancellation

### Tracking Upload Progress

Monitor `HttpEventType.UploadProgress` events to track upload progress:

```typescript
this.uploadService.upload(file).subscribe({
  next: (event) => {
    if (event.type === HttpEventType.UploadProgress && event.total) {
      const progress = Math.round(100 * event.loaded / event.total);
      this.fileUploadComponent.updateFileStatus(
        fileItem.id,
        FileStatus.UPLOADING,
        progress
      );
    }
  }
});
```

### Implementing Cancellation

Use RxJS `Subject` and `takeUntil` operator to enable cancellation:

```typescript
// Create cancellation subject
const cancellation$ = new Subject<void>();
this.uploadCancellations.set(fileItem.id, cancellation$);

// Use takeUntil in upload pipeline
this.uploadService.upload(file)
  .pipe(takeUntil(cancellation$))
  .subscribe({...});

// Cancel upload
cancelUpload(fileItem: FileUploadItem): void {
  const cancellation$ = this.uploadCancellations.get(fileItem.id);
  if (cancellation$) {
    cancellation$.next();
    cancellation$.complete();
    this.uploadCancellations.delete(fileItem.id);
  }
}
```

## Error Handling and Retry Strategies

### Automatic Retry with Exponential Backoff

Use RxJS `retry` operator for automatic retries:

```typescript
this.uploadService.upload(file)
  .pipe(
    retry({
      count: 3,
      delay: (error, retryCount) => {
        console.log(`Retry attempt ${retryCount}/3`);
        // Exponential backoff: 1s, 2s, 4s
        const delayMs = Math.pow(2, retryCount - 1) * 1000;
        return timer(delayMs);
      }
    })
  )
  .subscribe({...});
```

### Manual Retry

Provide a retry button for user-initiated retries:

```typescript
retryUpload(fileItem: FileUploadItem): void {
  // Reset retry count
  this.retryAttempts.delete(fileItem.id);
  
  // Restart upload
  if (fileItem.file) {
    this.uploadFile(fileItem, fileItem.file);
  }
}
```

### Error Handling Best Practices

1. **Display User-Friendly Messages**: Convert technical errors to readable messages
2. **Log Errors**: Keep detailed logs for debugging
3. **Provide Recovery Options**: Offer retry or cancel options
4. **Track Retry Attempts**: Limit retries to prevent infinite loops
5. **Clean Up Resources**: Remove cancellation subjects and tracking data

```typescript
.subscribe({
  error: (error) => {
    // Extract user-friendly message
    const message = error.error?.message || 'Upload failed';
    
    // Update UI
    this.fileUploadComponent.updateFileStatus(
      fileItem.id,
      FileStatus.ERROR,
      0,
      message
    );
    
    // Log for debugging
    console.error('Upload error:', error);
    
    // Clean up
    this.uploadCancellations.delete(fileItem.id);
  }
});
```

## Custom Upload Service Integration

### Creating Your Upload Service

Replace the mock service with your actual upload service:

```typescript
@Injectable({ providedIn: 'root' })
export class CustomUploadService {
  constructor(private http: HttpClient) {}

  upload(file: File): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post('/api/upload', formData, {
      reportProgress: true,
      observe: 'events'
    });
  }
}
```

### Using Your Service

Inject and use your service in the component:

```typescript
export class ManualUploadComponent {
  constructor(private uploadService: CustomUploadService) {}

  private uploadFile(fileItem: FileUploadItem, file: File): void {
    this.uploadService.upload(file).subscribe({...});
  }
}
```

## Common Patterns

### Pattern 1: Chunked Upload

For large files, implement chunked uploads:

```typescript
private uploadFileInChunks(file: File): void {
  const chunkSize = 1024 * 1024; // 1MB chunks
  const chunks = Math.ceil(file.size / chunkSize);
  
  for (let i = 0; i < chunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end);
    
    // Upload chunk
    this.uploadChunk(chunk, i, chunks);
  }
}
```

### Pattern 2: Pre-Upload Validation

Validate files before uploading:

```typescript
onFilesSelected(files: File[]): void {
  files.forEach(file => {
    // Custom validation
    if (this.validateFile(file)) {
      this.uploadFile(fileItem, file);
    } else {
      this.fileUploadComponent.updateFileStatus(
        fileItem.id,
        FileStatus.ERROR,
        0,
        'Custom validation failed'
      );
    }
  });
}
```

### Pattern 3: Batch Upload with Concurrency Control

Limit concurrent uploads:

```typescript
private uploadQueue: File[] = [];
private activeUploads = 0;
private readonly MAX_CONCURRENT = 3;

private processUploadQueue(): void {
  while (this.activeUploads < this.MAX_CONCURRENT && this.uploadQueue.length > 0) {
    const file = this.uploadQueue.shift()!;
    this.activeUploads++;
    this.uploadFile(file).subscribe({
      complete: () => {
        this.activeUploads--;
        this.processUploadQueue();
      }
    });
  }
}
```

## Troubleshooting

### Issue: updateFileStatus() not working

**Problem**: Calling `updateFileStatus()` has no effect

**Solution**: Ensure you have a `@ViewChild` reference to the FileUploadComponent:

```typescript
@ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;
```

### Issue: Upload continues after cancellation

**Problem**: Upload doesn't stop when cancel is clicked

**Solution**: Ensure you're using `takeUntil` in the upload pipeline:

```typescript
this.uploadService.upload(file)
  .pipe(takeUntil(cancellation$))
  .subscribe({...});
```

### Issue: Retry doesn't work

**Problem**: Retry button doesn't restart upload

**Solution**: Ensure the File object is still available in the FileUploadItem:

```typescript
if (fileItem.file) {
  this.uploadFile(fileItem, fileItem.file);
} else {
  console.error('File object not available for retry');
}
```

### Issue: Progress not updating

**Problem**: Progress bar stays at 0%

**Solution**: Ensure your upload service reports progress:

```typescript
this.http.post(url, data, {
  reportProgress: true,  // Enable progress reporting
  observe: 'events'      // Observe all events
});
```

## Related Examples

- [02-multiple-auto-upload](../02-multiple-auto-upload/README.md) - Compare with auto-upload mode
- [05-custom-validation](../05-custom-validation/README.md) - Add custom validation before upload
- [08-conditional-readonly](../08-conditional-readonly/README.md) - Combine with permission-based access

## Additional Resources

- [FileUploadComponent API Documentation](../../README.md)
- [RxJS takeUntil Documentation](https://rxjs.dev/api/operators/takeUntil)
- [RxJS retry Documentation](https://rxjs.dev/api/operators/retry)
- [Angular HttpClient Progress Events](https://angular.io/guide/http#tracking-and-showing-request-progress)
