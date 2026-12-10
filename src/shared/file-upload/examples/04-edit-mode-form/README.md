# Edit Mode Form Integration

## Overview

This example demonstrates how to integrate the FileUploadComponent with Angular Reactive Forms in an edit scenario. The component implements Angular's ControlValueAccessor interface, allowing seamless integration with reactive forms. When the form is initialized with attachment IDs, the component automatically loads the corresponding files from the server. As users upload new files or remove existing ones, the form control value is automatically synchronized.

## Use Case

Use this pattern when you need:
- Edit forms where existing files need to be displayed
- Automatic loading of files from attachment IDs
- Seamless synchronization between form control and file uploads
- Form validation that includes file requirements
- Ability to add new files while preserving existing ones
- Automatic form control updates when files are uploaded or removed

**Real-world scenarios:**
- Document management systems with edit functionality
- Profile pages where users can update their documents
- Application forms that can be edited after initial submission
- Content management systems with file attachments
- Any form that needs to display and manage existing files

## Key Features

- **ControlValueAccessor Integration**: Component works seamlessly with formControlName
- **Automatic File Loading**: Existing files are loaded from attachment IDs on form initialization
- **Form Control Synchronization**: Form value updates automatically when files are uploaded or removed
- **Form Validation**: Supports Angular form validators (required, custom validators, etc.)
- **Auto-Upload Mode**: Files are automatically uploaded to server after selection
- **Download Support**: Users can download existing files
- **Two-Way Binding**: Form control and component stay perfectly synchronized
- **Edit Mode Support**: Load existing data and allow modifications

## Implementation

### TypeScript Component

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '../../index';

@Component({
  selector: 'app-edit-mode-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FileUploadComponent
  ],
  templateUrl: './edit-mode-form.component.html',
  styleUrl: './edit-mode-form.component.scss'
})
export class EditModeFormComponent implements OnInit {
  // Reactive form with file upload integration
  editForm: FormGroup;

  // Track upload progress for UI feedback
  uploadInProgress = false;

  // Simulated existing data (would come from backend in real app)
  existingData = {
    title: 'Workshop Application',
    description: 'Annual technology workshop for developers',
    attachmentIds: ['existing-file-1', 'existing-file-2']
  };

  constructor(private fb: FormBuilder) {
    // Initialize the reactive form
    this.editForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      // FileUploadComponent integrates via formControlName
      // Validators.required ensures at least one file is uploaded
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    // Load existing data into the form
    this.loadExistingData();
  }

  loadExistingData(): void {
    // Patch form values with existing data
    this.editForm.patchValue({
      title: this.existingData.title,
      description: this.existingData.description,
      // Setting attachmentIds triggers FileUploadComponent's writeValue()
      // which automatically loads the files from the server
      attachmentIds: this.existingData.attachmentIds
    });
  }

  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    // The FileUploadComponent automatically updates the form control value
    // with the new attachment ID via its ControlValueAccessor implementation

  }

  onUploadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Upload error:', event);
  }

  onFileRemoved(file: FileUploadItem): void {
    // The FileUploadComponent automatically updates the form control value
    // by removing the attachment ID

  }

  onFilesSelected(files: File[]): void {
    this.uploadInProgress = true;
  }

  onSubmit(): void {
    if (this.editForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.editForm.controls).forEach(key => {
        this.editForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (this.uploadInProgress) {
      return;
    }

    // Get form values including attachment IDs
    const formData = this.editForm.value;


    // Send to backend API
    // this.apiService.updateWorkshop(formData).subscribe(...);
  }

  hasError(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
```

### HTML Template

```html
<form [formGroup]="editForm" (ngSubmit)="onSubmit()">
  
  <!-- Title Field -->
  <div class="form-field">
    <label for="title">Title <span class="required">*</span></label>
    <input
      id="title"
      type="text"
      formControlName="title"
      placeholder="Enter title"
    />
    <div class="error-message" *ngIf="hasError('title')">
      Title is required
    </div>
  </div>

  <!-- Description Field -->
  <div class="form-field">
    <label for="description">Description <span class="required">*</span></label>
    <textarea
      id="description"
      formControlName="description"
      placeholder="Enter description"
      rows="4"
    ></textarea>
    <div class="error-message" *ngIf="hasError('description')">
      Description is required
    </div>
  </div>

  <!-- File Upload Field -->
  <div class="form-field">
    <label>Attachments <span class="required">*</span></label>
    
    <!-- FileUploadComponent integrated with formControlName -->
    <app-file-upload
      formControlName="attachmentIds"
      [autoUpload]="true"
      [multiple]="true"
      [enableDownload]="true"
      [maxFileCount]="5"
      uploadZoneText="Upload Files (Required)"
      uploadZoneSubText="Max 5 files, 10MB each"
      (uploadComplete)="onUploadComplete($event)"
      (uploadError)="onUploadError($event)"
      (fileRemoved)="onFileRemoved($event)"
      (filesSelected)="onFilesSelected($event)"
    ></app-file-upload>
    
    <div class="error-message" *ngIf="hasError('attachmentIds')">
      At least one file is required
    </div>
  </div>

  <!-- Form Actions -->
  <div class="form-actions">
    <button type="submit" [disabled]="uploadInProgress">
      <span *ngIf="!uploadInProgress">Save Changes</span>
      <span *ngIf="uploadInProgress">Uploading...</span>
    </button>
  </div>
</form>
```

## How to Use

### Step 1: Import Required Dependencies

```typescript
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent, FileUploadItem, FileUploadResponse } from '@shared/file-upload';
```

### Step 2: Add to Component Imports

```typescript
@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,      // Required for reactive forms
    FileUploadComponent       // File upload component
  ],
  // ...
})
```

### Step 3: Create Reactive Form with File Upload Control

```typescript
export class YourComponent implements OnInit {
  editForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.editForm = this.fb.group({
      title: ['', Validators.required],
      // File upload control - stores array of attachment IDs
      attachmentIds: [[], Validators.required]
    });
  }

  ngOnInit(): void {
    // Load existing data
    this.editForm.patchValue({
      title: 'Existing Title',
      // Setting attachment IDs automatically loads files
      attachmentIds: ['file-id-1', 'file-id-2']
    });
  }
}
```

### Step 4: Add Component to Template with formControlName

```html
<form [formGroup]="editForm" (ngSubmit)="onSubmit()">
  <app-file-upload
    formControlName="attachmentIds"
    [autoUpload]="true"
    [multiple]="true"
    [enableDownload]="true"
    (uploadComplete)="onUploadComplete($event)"
    (fileRemoved)="onFileRemoved($event)"
  ></app-file-upload>
  
  <button type="submit">Save</button>
</form>
```

### Step 5: Handle Form Submission

```typescript
onSubmit(): void {
  if (this.editForm.invalid) {
    return;
  }

  const formData = this.editForm.value;
  // formData.attachmentIds contains all uploaded file IDs
  
  this.apiService.updateData(formData).subscribe({
    next: (response) => {
    },
    error: (error) => {
    }
  });
}
```

## ControlValueAccessor Integration

The FileUploadComponent implements Angular's ControlValueAccessor interface, which enables seamless integration with reactive forms. Here's how it works:

### writeValue(value: string[]): void

Called when the form control value is set programmatically:

```typescript
// When you do this:
this.editForm.patchValue({
  attachmentIds: ['file-1', 'file-2']
});

// The component's writeValue() is called with ['file-1', 'file-2']
// It then automatically calls loadExistingFiles() to fetch and display the files
```

### registerOnChange(fn: Function): void

Registers a callback that the component calls when its value changes:

```typescript
// When a file is uploaded:
onUploadComplete(event) {
  // Component internally calls:
  this.onChange(this.getUploadedAttachmentIds());
  // This updates the form control value automatically
}

// When a file is removed:
removeFile(file) {
  // Component internally calls:
  this.onChange(this.getUploadedAttachmentIds());
  // This updates the form control value automatically
}
```

### registerOnTouched(fn: Function): void

Registers a callback that the component calls when it's touched:

```typescript
// Called when user interacts with the component
// Marks the form control as touched for validation
```

### setDisabledState(isDisabled: boolean): void

Propagates disabled state from form control to component:

```typescript
// When you do this:
this.editForm.get('attachmentIds')?.disable();

// The component's setDisabledState(true) is called
// Component becomes disabled (no file selection allowed)
```

## Form Validation Patterns

### Required Files Validation

```typescript
// Require at least one file
attachmentIds: [[], Validators.required]

// Check validation in template
<div *ngIf="editForm.get('attachmentIds')?.invalid && editForm.get('attachmentIds')?.touched">
  At least one file is required
</div>
```

### Minimum File Count Validation

```typescript
// Custom validator for minimum file count
function minFileCount(min: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value || !Array.isArray(value)) {
      return null;
    }
    return value.length >= min ? null : { minFileCount: { min, actual: value.length } };
  };
}

// Use in form
attachmentIds: [[], [Validators.required, minFileCount(2)]]
```

### Maximum File Count Validation

```typescript
// Custom validator for maximum file count
function maxFileCount(max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value || !Array.isArray(value)) {
      return null;
    }
    return value.length <= max ? null : { maxFileCount: { max, actual: value.length } };
  };
}

// Use in form
attachmentIds: [[], [Validators.required, maxFileCount(5)]]
```

### Conditional Validation

```typescript
ngOnInit(): void {
  // Make files required only if certain condition is met
  this.editForm.get('requiresFiles')?.valueChanges.subscribe(requiresFiles => {
    const attachmentControl = this.editForm.get('attachmentIds');
    
    if (requiresFiles) {
      attachmentControl?.setValidators([Validators.required]);
    } else {
      attachmentControl?.clearValidators();
    }
    
    attachmentControl?.updateValueAndValidity();
  });
}
```

## Form Synchronization

### How Values Stay Synchronized

The component automatically keeps the form control value synchronized:

```typescript
// Initial load - Form → Component
this.editForm.patchValue({
  attachmentIds: ['file-1', 'file-2']
});
// Component receives these IDs and loads the files

// File uploaded - Component → Form
// User uploads a new file
// Component automatically updates form control:
// attachmentIds: ['file-1', 'file-2', 'file-3']

// File removed - Component → Form
// User removes a file
// Component automatically updates form control:
// attachmentIds: ['file-1', 'file-3']

// Form always has current attachment IDs
```

### Tracking Form Changes

```typescript
ngOnInit(): void {
  // Subscribe to attachment IDs changes
  this.editForm.get('attachmentIds')?.valueChanges.subscribe(attachmentIds => {
    
    // Update UI, enable/disable buttons, etc.
    this.hasFiles = attachmentIds && attachmentIds.length > 0;
  });
}
```

### Programmatic Updates

```typescript
// Add files programmatically
addExistingFiles(fileIds: string[]): void {
  const currentIds = this.editForm.get('attachmentIds')?.value || [];
  const newIds = [...currentIds, ...fileIds];
  
  this.editForm.patchValue({
    attachmentIds: newIds
  });
  // Component automatically loads the new files
}

// Clear all files
clearFiles(): void {
  this.editForm.patchValue({
    attachmentIds: []
  });
  // Component automatically clears its file list
}

// Replace files
replaceFiles(fileIds: string[]): void {
  this.editForm.patchValue({
    attachmentIds: fileIds
  });
  // Component automatically loads the new files
}
```

## Common Patterns

### Disable Submit Until Uploads Complete

```typescript
export class YourComponent {
  uploadInProgress = false;

  onFilesSelected(files: File[]): void {
    this.uploadInProgress = true;
  }

  onUploadComplete(): void {
    // Check if all uploads are complete
    this.checkUploadStatus();
  }

  onUploadError(): void {
    this.checkUploadStatus();
  }

  checkUploadStatus(): void {
    // In auto-upload mode, check if any files are still uploading
    // This would require a ViewChild reference to the component
    // or tracking upload state in your component
    this.uploadInProgress = false;
  }

  get canSubmit(): boolean {
    return this.editForm.valid && !this.uploadInProgress;
  }
}
```

```html
<button type="submit" [disabled]="!canSubmit">
  <span *ngIf="!uploadInProgress">Save Changes</span>
  <span *ngIf="uploadInProgress">Uploading...</span>
</button>
```

### Show File Count in Form

```typescript
get fileCount(): number {
  const attachmentIds = this.editForm.get('attachmentIds')?.value;
  return attachmentIds ? attachmentIds.length : 0;
}
```

```html
<div class="file-count">
  Files attached: {{ fileCount }}
</div>
```

### Warn Before Leaving with Unsaved Changes

```typescript
@HostListener('window:beforeunload', ['$event'])
unloadNotification($event: any): void {
  if (this.editForm.dirty) {
    $event.returnValue = true;
  }
}

// Or use Angular Router guard
canDeactivate(): boolean {
  if (this.editForm.dirty) {
    return confirm('You have unsaved changes. Do you want to leave?');
  }
  return true;
}
```

### Reset Form to Initial State

```typescript
initialFormValue: any;

ngOnInit(): void {
  this.loadExistingData();
  
  // Store initial value after loading
  this.initialFormValue = this.editForm.value;
}

resetForm(): void {
  this.editForm.patchValue(this.initialFormValue);
  this.editForm.markAsPristine();
  this.editForm.markAsUntouched();
}
```

### Handle Partial Form Updates

```typescript
savePartial(): void {
  // Save only changed fields
  const changes: any = {};
  
  Object.keys(this.editForm.controls).forEach(key => {
    const control = this.editForm.get(key);
    if (control?.dirty) {
      changes[key] = control.value;
    }
  });
  
  if (Object.keys(changes).length > 0) {
    this.apiService.updatePartial(changes).subscribe(...);
  }
}
```

## Loading Existing Files

### How It Works

When you set the form control value with attachment IDs, the component automatically loads the files:

```typescript
// 1. Set form value with attachment IDs
this.editForm.patchValue({
  attachmentIds: ['file-1', 'file-2']
});

// 2. Component's writeValue() is called
// 3. Component calls loadExistingFiles(['file-1', 'file-2'])
// 4. Component fetches file metadata from server
// 5. Files are displayed in the component
```

### Backend Requirements

Your backend must support fetching file metadata by attachment IDs:

```typescript
// GET /api/files/download-multiple
// Request body: { attachmentIds: ['file-1', 'file-2'] }
// Response: [
//   { name: 'document.pdf', mimeType: 'application/pdf', stream: 'base64...' },
//   { name: 'image.jpg', mimeType: 'image/jpeg', stream: 'base64...' }
// ]
```

### Error Handling

```typescript
ngOnInit(): void {
  this.loadExistingData();
  
  // Listen for download errors
  this.editForm.get('attachmentIds')?.statusChanges.subscribe(status => {
    if (status === 'INVALID') {
      console.error('Failed to load some files');
    }
  });
}
```

## Troubleshooting

### Files Don't Load on Form Initialization

**Problem**: Form is initialized with attachment IDs but files don't appear.

**Solution**: 
1. Check that attachment IDs are valid and exist on the server
2. Verify the backend endpoint is working correctly
3. Check browser console for errors
4. Ensure `writeValue()` is being called:

```typescript
ngOnInit(): void {
  // Add logging to verify
  console.log('Setting attachment IDs:', this.existingData.attachmentIds);
  
  this.editForm.patchValue({
    attachmentIds: this.existingData.attachmentIds
  });
  
  // Check form value after patch
  console.log('Form value:', this.editForm.value);
}
```

### Form Control Not Updating After Upload

**Problem**: Files upload successfully but form control value doesn't update.

**Solution**: This should happen automatically via ControlValueAccessor. If it doesn't:
1. Verify `[autoUpload]="true"` is set
2. Check that you're using `formControlName` (not `[(files)]`)
3. Ensure the component is properly imported
4. Check browser console for errors

```typescript
// Verify form control updates
onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
  
  // Check form value
  setTimeout(() => {
  }, 100);
}
```

### Validation Not Working

**Problem**: Form validation doesn't trigger or show errors.

**Solution**:
1. Ensure validators are set on the form control:

```typescript
attachmentIds: [[], Validators.required]
```

2. Mark field as touched to show errors:

```typescript
onSubmit(): void {
  if (this.editForm.invalid) {
    Object.keys(this.editForm.controls).forEach(key => {
      this.editForm.get(key)?.markAsTouched();
    });
    return;
  }
}
```

3. Check validation in template:

```html
<div *ngIf="editForm.get('attachmentIds')?.invalid && editForm.get('attachmentIds')?.touched">
  At least one file is required
</div>
```

### Form Submits with Empty Attachment IDs

**Problem**: Form submits even though no files are uploaded.

**Solution**: Add `Validators.required` to the attachmentIds control:

```typescript
attachmentIds: [[], Validators.required]
```

And check validation before submitting:

```typescript
onSubmit(): void {
  if (this.editForm.invalid) {
    console.log('Form is invalid');
    return;
  }
  
  // Proceed with submission
}
```

### Files Removed But Form Control Still Has IDs

**Problem**: User removes files but form control value still contains attachment IDs.

**Solution**: This should happen automatically. If it doesn't:
1. Verify you're using `formControlName` (not manual binding)
2. Check that `fileRemoved` event is firing
3. Ensure the component's ControlValueAccessor is working:

```typescript
onFileRemoved(file: FileUploadItem): void {
  
  // Check form value after removal
  setTimeout(() => {
  }, 100);
}
```

### Cannot Edit Form After Loading

**Problem**: Form fields are disabled or readonly after loading existing data.

**Solution**: Check that you're not accidentally disabling the form:

```typescript
// Don't do this:
this.editForm.disable();

// If you need to disable specific fields:
this.editForm.get('title')?.disable();

// But keep attachmentIds enabled:
this.editForm.get('attachmentIds')?.enable();
```

## Performance Considerations

### Large Forms with Many Files

For forms with many existing files:
- Files are loaded asynchronously, so the form remains responsive
- Consider showing a loading indicator while files are being fetched
- Implement pagination or lazy loading for very large file lists

```typescript
loadingFiles = false;

loadExistingData(): void {
  this.loadingFiles = true;
  
  this.editForm.patchValue({
    title: this.existingData.title,
    attachmentIds: this.existingData.attachmentIds
  });
  
  // Files load asynchronously
  // You can track completion via the component's events
  setTimeout(() => {
    this.loadingFiles = false;
  }, 2000);
}
```

### Form Value Changes

Be careful with valueChanges subscriptions on forms with file uploads:

```typescript
ngOnInit(): void {
  // This will fire frequently as files upload
  this.editForm.valueChanges.subscribe(value => {
  });
  
  // Better: Subscribe to specific controls
  this.editForm.get('title')?.valueChanges.subscribe(title => {
  });
}
```

### Memory Management

Clean up subscriptions when component is destroyed:

```typescript
private destroy$ = new Subject<void>();

ngOnInit(): void {
  this.editForm.valueChanges
    .pipe(takeUntil(this.destroy$))
    .subscribe(value => {
      // Handle changes
    });
}

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}
```

## Related Examples

- **[Basic Single Upload](../01-basic-single-upload/README.md)**: Learn the basics of file upload
- **[Multiple Auto-Upload](../02-multiple-auto-upload/README.md)**: Understand auto-upload mode
- **[Readonly Mode](../03-readonly-mode/README.md)**: Display files in view-only mode
- **[Custom Validation](../05-custom-validation/README.md)**: Add custom file validation to forms
- **[Conditional Readonly](../08-conditional-readonly/README.md)**: Toggle between edit and readonly modes

## Next Steps

Once you're comfortable with form integration, explore:

1. **[Custom Validation](../05-custom-validation/README.md)** - Add custom file type and size validation
2. **[Conditional Readonly](../08-conditional-readonly/README.md)** - Implement permission-based access control
3. **[Custom Styling](../07-custom-styling/README.md)** - Customize the component's appearance

