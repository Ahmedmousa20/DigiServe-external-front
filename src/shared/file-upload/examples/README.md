# FileUploadComponent Examples

## Introduction

Welcome to the FileUploadComponent examples collection! This directory contains comprehensive, runnable examples demonstrating various usage scenarios, integration patterns, and best practices for the FileUploadComponent. Each example is a standalone Angular component with complete documentation to help you quickly understand and implement the component in different contexts.

## Quick Start

### Running the Examples

Each example is a standalone Angular component that can be:

1. **Copied directly** into your application
2. **Imported** into a demo/playground component for testing
3. **Used as a template** for your specific use case

### Using an Example

1. Navigate to the example folder (e.g., `01-basic-single-upload/`)
2. Read the example's README.md for detailed documentation
3. Copy the component files (`.ts`, `.html`, `.scss`) to your project
4. Adjust the configuration to match your requirements
5. Import necessary dependencies and services

## Examples by Complexity

### Basic Examples
Perfect for getting started with the FileUploadComponent.

- **[01 - Basic Single Upload](./01-basic-single-upload/README.md)** - Simplest implementation with single file selection
- **[02 - Multiple Auto Upload](./02-multiple-auto-upload/README.md)** - Batch file upload with automatic server upload
- **[03 - Readonly Mode](./03-readonly-mode/README.md)** - Display files in view-only mode with download capability

### Intermediate Examples
More advanced patterns for common use cases.

- **[04 - Edit Mode Form](./04-edit-mode-form/README.md)** - Reactive forms integration for edit scenarios
- **[05 - Custom Validation](./05-custom-validation/README.md)** - Custom file type and size restrictions
- **[06 - Manual Upload](./06-manual-upload/README.md)** - Custom upload logic with manual progress tracking

### Advanced Examples
Complex scenarios and customization patterns.

- **[07 - Custom Styling](./07-custom-styling/README.md)** - Visual customization and theming
- **[08 - Conditional Readonly](./08-conditional-readonly/README.md)** - Permission-based file access control

## Examples by Category

### Upload Modes
- [Basic Single Upload](./01-basic-single-upload/README.md) - Manual mode with single file
- [Multiple Auto Upload](./02-multiple-auto-upload/README.md) - Auto-upload with multiple files
- [Manual Upload](./06-manual-upload/README.md) - Custom upload service integration

### Readonly/View Mode
- [Readonly Mode](./03-readonly-mode/README.md) - View and download existing files
- [Conditional Readonly](./08-conditional-readonly/README.md) - Toggle between edit and readonly

### Forms Integration
- [Edit Mode Form](./04-edit-mode-form/README.md) - Reactive forms with ControlValueAccessor

### Customization
- [Custom Validation](./05-custom-validation/README.md) - File type and size restrictions
- [Custom Styling](./07-custom-styling/README.md) - Visual themes and RTL support

## All Examples

| # | Example | Description | Complexity | Category |
|---|---------|-------------|------------|----------|
| 01 | [Basic Single Upload](./01-basic-single-upload/README.md) | Simplest file upload with single file selection and manual mode | Basic | Upload |
| 02 | [Multiple Auto Upload](./02-multiple-auto-upload/README.md) | Batch file upload with automatic server upload and progress tracking | Basic | Upload |
| 03 | [Readonly Mode](./03-readonly-mode/README.md) | Display files in view-only mode with download functionality | Basic | Readonly |
| 04 | [Edit Mode Form](./04-edit-mode-form/README.md) | Integrate file upload with reactive forms for edit scenarios | Intermediate | Forms |
| 05 | [Custom Validation](./05-custom-validation/README.md) | Custom file type restrictions and size limits with error handling | Intermediate | Customization |
| 06 | [Manual Upload](./06-manual-upload/README.md) | Custom upload service with manual progress tracking and retry logic | Intermediate | Upload |
| 07 | [Custom Styling](./07-custom-styling/README.md) | Visual customization with themes, custom CSS, and RTL support | Advanced | Customization |
| 08 | [Conditional Readonly](./08-conditional-readonly/README.md) | Permission-based access control with mode switching | Advanced | Readonly |

## Common Patterns Quick Reference

### Single File Upload
```typescript
<app-file-upload
  (filesSelected)="onFilesSelected($event)"
  (validationError)="onValidationError($event)">
</app-file-upload>
```
See: [Basic Single Upload](./01-basic-single-upload/README.md)

### Multiple Files with Auto-Upload
```typescript
<app-file-upload
  [autoUpload]="true"
  [multiple]="true"
  [maxFileCount]="5"
  (uploadComplete)="onUploadComplete($event)"
  (uploadError)="onUploadError($event)">
</app-file-upload>
```
See: [Multiple Auto Upload](./02-multiple-auto-upload/README.md)

### Readonly Mode
```typescript
<app-file-upload
  [readonly]="true"
  [files]="existingFiles"
  [enableDownload]="true"
  (downloadComplete)="onDownloadComplete($event)">
</app-file-upload>
```
See: [Readonly Mode](./03-readonly-mode/README.md)

### Reactive Forms Integration
```typescript
<form [formGroup]="form">
  <app-file-upload
    [autoUpload]="true"
    [enableDownload]="true"
    formControlName="attachmentIds">
  </app-file-upload>
</form>
```
See: [Edit Mode Form](./04-edit-mode-form/README.md)

### Custom File Type Validation
```typescript
<app-file-upload
  [acceptedFileTypes]="['.jpg', '.jpeg', '.png', '.gif']"
  [maxFileSize]="5242880"
  uploadZoneText="Upload Images Only"
  uploadZoneSubText="Max 5MB, JPG/PNG/GIF only">
</app-file-upload>
```
See: [Custom Validation](./05-custom-validation/README.md)

### Manual Upload with Progress Tracking
```typescript
onFilesSelected(files: File[]) {
  files.forEach(file => {
    const fileId = generateUUID();
    this.uploadService.upload(file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress) {
          const progress = Math.round(100 * event.loaded / event.total!);
          this.fileUpload.updateFileStatus(fileId, FileStatus.UPLOADING, progress);
        }
      },
      complete: () => {
        this.fileUpload.updateFileStatus(fileId, FileStatus.SUCCESS);
      }
    });
  });
}
```
See: [Manual Upload](./06-manual-upload/README.md)

## Troubleshooting

### Files Not Uploading

**Problem**: Files are selected but not uploading to the server.

**Solutions**:
- Check if `autoUpload` is set to `true` for automatic uploads
- Verify the upload service URL is correctly configured
- Ensure you're handling the `filesSelected` event in manual mode
- See: [Multiple Auto Upload](./02-multiple-auto-upload/README.md) or [Manual Upload](./06-manual-upload/README.md)

### Validation Errors

**Problem**: Files are being rejected unexpectedly.

**Solutions**:
- Check `acceptedFileTypes` configuration matches your file extensions
- Verify `maxFileSize` is set appropriately (in bytes)
- Check `maxFileCount` if uploading multiple files
- Handle `validationError` event to display user-friendly messages
- See: [Custom Validation](./05-custom-validation/README.md)

### Form Integration Issues

**Problem**: File upload not syncing with reactive forms.

**Solutions**:
- Ensure you're using `formControlName` directive
- Set `autoUpload="true"` to automatically populate attachment IDs
- Handle `uploadComplete` and `fileRemoved` events to sync form state
- Initialize form control with existing attachment IDs for edit mode
- See: [Edit Mode Form](./04-edit-mode-form/README.md)

### Download Not Working

**Problem**: Files not downloading in readonly mode.

**Solutions**:
- Verify `readonly="true"` is set
- Ensure `enableDownload="true"` is configured
- Check that files are loaded with valid attachment IDs
- Handle `downloadError` event for error feedback
- See: [Readonly Mode](./03-readonly-mode/README.md)

### Styling Issues

**Problem**: Component doesn't match application design.

**Solutions**:
- Use `customClass` input to apply custom CSS classes
- Override component styles in your component's SCSS file
- Check RTL support if using Arabic or other RTL languages
- See: [Custom Styling](./07-custom-styling/README.md)

### Permission-Based Access

**Problem**: Need to show/hide upload functionality based on user permissions.

**Solutions**:
- Use `readonly` input bound to permission check
- Toggle between edit and readonly modes dynamically
- Maintain file list across mode changes
- See: [Conditional Readonly](./08-conditional-readonly/README.md)

## Additional Resources

- [FileUploadComponent Main Documentation](../README.md)
- [Component API Reference](../README.md#api-reference)
- [Service Documentation](../services/README.md)
- [Models and Interfaces](../models/file-upload.models.ts)

## Contributing Examples

If you have a useful pattern or use case that isn't covered here, consider contributing an example! Follow the existing structure:

1. Create a numbered folder (e.g., `09-your-example/`)
2. Include component files (`.ts`, `.html`, `.scss`)
3. Write a comprehensive README.md
4. Add inline code comments
5. Update this index README with your example

## Support

For issues, questions, or feature requests related to the FileUploadComponent, please contact the development team or refer to the main component documentation.
