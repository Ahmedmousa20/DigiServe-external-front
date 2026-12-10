# Basic Single File Upload

## Overview

This example demonstrates the simplest possible implementation of the FileUploadComponent. It shows how to configure the component for single file selection in manual mode, where the parent component is responsible for handling the upload logic.

## Use Case

Use this pattern when you need:
- Simple single file selection
- Manual control over the upload process
- To validate files before uploading
- To implement custom upload logic
- A lightweight file picker without automatic server integration

**Real-world scenarios:**
- Profile picture upload where you want to preview before saving
- Document attachment where upload happens as part of a larger form submission
- File selection for client-side processing before server upload

## Key Features

- **Single File Selection**: Only one file can be selected at a time
- **Manual Mode**: Parent component controls when and how files are uploaded
- **Validation**: Built-in file type and size validation
- **Event Handling**: React to file selection, validation errors, and file removal
- **File Display**: Shows selected file with remove capability
- **Drag and Drop**: Supports both click-to-browse and drag-and-drop

## Implementation

### TypeScript Component

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, ValidationError } from '../../index';

@Component({
  selector: 'app-basic-single-upload',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './basic-single-upload.component.html',
  styleUrl: './basic-single-upload.component.scss'
})
export class BasicSingleUploadComponent {
  // Array to store the selected file
  selectedFiles: FileUploadItem[] = [];

  // Store the native File object for manual upload
  fileToUpload: File | null = null;

  // Handle file selection event
  onFilesSelected(files: File[]): void {
    console.log('Files selected:', files);
    
    if (files.length > 0) {
      this.fileToUpload = files[0];
      
      // Here you would typically:
      // 1. Upload the file to your server
      // 2. Update the file status using updateFileStatus()
      // 3. Handle upload progress and errors
    }
  }

  // Handle validation errors
  onValidationError(error: ValidationError): void {
    console.error('Validation error:', error);
    
    // The component automatically displays error messages
    // You can also handle errors here for custom logic
  }

  // Handle file removal event
  onFileRemoved(file: FileUploadItem): void {
    this.fileToUpload = null;
  }
}
```

### HTML Template

```html
<div class="basic-single-upload-example">
  <h2>Basic Single File Upload</h2>
  
  <p class="description">
    This example shows the simplest file upload configuration. 
    Select a single file and see it appear in the list below.
  </p>

  <!-- FileUploadComponent with minimal configuration -->
  <app-file-upload
    [multiple]="false"
    [(files)]="selectedFiles"
    (filesSelected)="onFilesSelected($event)"
    (validationError)="onValidationError($event)"
    (fileRemoved)="onFileRemoved($event)">
  </app-file-upload>

  <!-- Display information about the selected file -->
  <div class="file-info" *ngIf="fileToUpload">
    <h3>Selected File Information:</h3>
    <ul>
      <li><strong>Name:</strong> {{ fileToUpload.name }}</li>
      <li><strong>Size:</strong> {{ (fileToUpload.size / 1024).toFixed(2) }} KB</li>
      <li><strong>Type:</strong> {{ fileToUpload.type || 'Unknown' }}</li>
    </ul>
  </div>
</div>
```

## How to Use

### Step 1: Import Required Dependencies

```typescript
import { FileUploadComponent, FileUploadItem, ValidationError } from '@shared/file-upload';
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

### Step 3: Add Component to Template

```html
<app-file-upload
  [multiple]="false"
  [(files)]="selectedFiles"
  (filesSelected)="onFilesSelected($event)"
  (validationError)="onValidationError($event)">
</app-file-upload>
```

### Step 4: Handle Events in Component

```typescript
export class YourComponent {
  selectedFiles: FileUploadItem[] = [];

  onFilesSelected(files: File[]): void {
    // Handle selected files
    // Upload to server, process, etc.
  }

  onValidationError(error: ValidationError): void {
    // Handle validation errors
    // Show custom notifications, log errors, etc.
  }
}
```

## Configuration Options

### Input Properties Used

| Property | Value | Description |
|----------|-------|-------------|
| `multiple` | `false` | Restricts selection to a single file |
| `files` | `FileUploadItem[]` | Two-way binding for file list |

### Events Used

| Event | Type | Description |
|-------|------|-------------|
| `filesSelected` | `File[]` | Emitted when valid files are selected |
| `validationError` | `ValidationError` | Emitted when validation fails |
| `fileRemoved` | `FileUploadItem` | Emitted when a file is removed |

### Default Validation Rules

The component uses these default validation rules:
- **Max File Size**: 10MB (10,485,760 bytes)
- **Accepted Types**: `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.png`, `.jpg`, `.jpeg`
- **Max File Count**: 1 (single file mode)

To customize these, see the [Custom Validation Example](../05-custom-validation/README.md).

## What Happens When

### User Selects a File
1. File is validated against size and type constraints
2. If valid: `filesSelected` event is emitted with the File object
3. If invalid: `validationError` event is emitted with error details
4. Valid files appear in the file list with a remove button

### User Removes a File
1. File is removed from the `selectedFiles` array
2. `fileRemoved` event is emitted with the removed file details
3. `filesChange` event is emitted for two-way binding

### Validation Fails
1. Error message is automatically displayed in the component
2. `validationError` event is emitted for custom handling
3. File is not added to the list

## Common Patterns

### Upload File After Selection

```typescript
onFilesSelected(files: File[]): void {
  if (files.length > 0) {
    const file = files[0];
    
    // Upload to your server
    this.uploadService.upload(file).subscribe({
      next: (response) => {
        console.log('Upload successful:', response);
      },
      error: (error) => {
        console.error('Upload failed:', error);
      }
    });
  }
}
```

### Show Custom Error Messages

```typescript
onValidationError(error: ValidationError): void {
  // Use your preferred notification service
  this.toastService.error(error.message);
  
  // Or log for analytics
  this.analyticsService.logError('file_validation_failed', {
    errorType: error.type,
    fileName: error.fileName
  });
}
```

### Clear Files Programmatically

```typescript
clearAllFiles(): void {
  this.selectedFiles = [];
  this.fileToUpload = null;
}
```

## Related Examples

- **[Multiple Auto Upload](../02-multiple-auto-upload/README.md)**: Learn how to enable automatic upload to server
- **[Manual Upload](../06-manual-upload/README.md)**: See complete manual upload implementation with progress tracking
- **[Custom Validation](../05-custom-validation/README.md)**: Customize file type and size restrictions
- **[Edit Mode Form](../04-edit-mode-form/README.md)**: Integrate with Angular Reactive Forms

## Troubleshooting

### Files Not Appearing After Selection

**Problem**: Files are selected but don't appear in the list.

**Solution**: Make sure you're using two-way binding with `[(files)]` or handling the `filesChange` event:

```html
<app-file-upload [(files)]="selectedFiles"></app-file-upload>
```

### Validation Errors Not Showing

**Problem**: Invalid files are selected but no error message appears.

**Solution**: The component automatically displays errors. If you're not seeing them, check:
1. The component's CSS is loaded correctly
2. You haven't overridden the error display styles
3. The validation rules match your expectations

### Want to Upload Automatically

**Problem**: You want files to upload immediately after selection.

**Solution**: Use auto-upload mode instead. See the [Multiple Auto Upload Example](../02-multiple-auto-upload/README.md):

```html
<app-file-upload [autoUpload]="true"></app-file-upload>
```

## Next Steps

Once you're comfortable with this basic example, explore:

1. **[Multiple Auto Upload](../02-multiple-auto-upload/README.md)** - Enable automatic server upload
2. **[Custom Validation](../05-custom-validation/README.md)** - Restrict file types and sizes
3. **[Manual Upload](../06-manual-upload/README.md)** - Implement custom upload logic with progress tracking
