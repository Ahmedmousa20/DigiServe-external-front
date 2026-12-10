import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, FileUploadResponse, ValidationError } from '../../index';

/**
 * Multiple Auto-Upload Example
 * 
 * This example demonstrates automatic file upload functionality with multiple file selection.
 * It shows how to:
 * - Configure the component for multiple file selection
 * - Enable auto-upload mode for automatic server upload
 * - Handle upload success and error events
 * - Track upload progress for each file
 * - Retrieve uploaded attachment IDs
 * - Display upload status and progress
 * 
 * This is ideal for scenarios where files should be uploaded immediately after selection.
 */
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
  /**
   * Array to store the uploaded files
   * In auto-upload mode, the component manages this array automatically
   */
  uploadedFiles: FileUploadItem[] = [];

  /**
   * Array to store successfully uploaded attachment IDs
   * These IDs can be used to reference files on the server
   */
  attachmentIds: string[] = [];

  /**
   * Track upload statistics
   */
  uploadStats = {
    total: 0,
    successful: 0,
    failed: 0,
    inProgress: 0
  };

  /**
   * Handle upload complete event
   * This event is emitted when a file upload completes successfully
   * 
   * @param event - Contains the file item and server response
   */
  onUploadComplete(event: { file: FileUploadItem; response: FileUploadResponse }): void {
    
    // Add the attachment ID to our array
    this.attachmentIds.push(event.response.id);
    
    // Update statistics
    this.uploadStats.successful++;
    this.uploadStats.inProgress--;
    
    
    // Here you would typically:
    // 1. Store the attachment ID in your application state
    // 2. Update your form or data model
    // 3. Show a success notification to the user
    // 4. Enable form submission if all files are uploaded
  }

  /**
   * Handle upload error event
   * This event is emitted when a file upload fails
   * 
   * @param event - Contains the file item and error details
   */
  onUploadError(event: { file: FileUploadItem; error: any }): void {
    console.error('Upload error:', event);
    
    // Update statistics
    this.uploadStats.failed++;
    this.uploadStats.inProgress--;
    
    // Here you would typically:
    // 1. Log the error for debugging
    // 2. Show an error notification to the user
    // 3. Provide retry options
    // 4. Update your application state
    
    // Extract error message from the error object
    const errorMessage = event.error?.error?.message || event.error?.message || 'Unknown error';
    console.error(`Failed to upload ${event.file.name}: ${errorMessage}`);
  }

  /**
   * Handle files selected event
   * This event is emitted when files are selected and validated
   * In auto-upload mode, files are automatically uploaded after this event
   * 
   * @param files - Array of native File objects that passed validation
   */
  onFilesSelected(files: File[]): void {
    console.log('Files selected:', files);
    
    // Update statistics
    this.uploadStats.total += files.length;
    this.uploadStats.inProgress += files.length;
    
    // In auto-upload mode, the component automatically starts uploading
    // You can use this event to:
    // 1. Show a loading indicator
    // 2. Disable form submission until uploads complete
    // 3. Track which files are being uploaded
    // 4. Update your UI state
  }

  /**
   * Handle validation errors
   * This event is emitted when a file fails validation
   * 
   * @param error - Validation error details
   */
  onValidationError(error: ValidationError): void {
    console.error('Validation error:', error);
    
    // The component automatically displays error messages
    // You can also handle errors here for custom logic
    // (e.g., logging, analytics, custom notifications)
  }

  /**
   * Handle file removal event
   * This event is emitted when user removes a file
   * In auto-upload mode, the file is also deleted from the server
   * 
   * @param file - The file that was removed
   */
  onFileRemoved(file: FileUploadItem): void {
    console.log('File removed:', file);
    
    // Update statistics based on file status
    if (file.status === 'success') {
      this.uploadStats.successful--;
      this.uploadStats.total--;
      
      // Remove from attachment IDs array
      // Note: In auto-upload mode, the component handles server deletion
      // We just need to update our local tracking
    } else if (file.status === 'error') {
      this.uploadStats.failed--;
      this.uploadStats.total--;
    } else if (file.status === 'uploading') {
      this.uploadStats.inProgress--;
      this.uploadStats.total--;
    }
    
    // Here you might want to:
    // 1. Update your application state
    // 2. Recalculate form validity
    // 3. Show a notification
  }

  /**
   * Get all successfully uploaded attachment IDs
   * This method retrieves attachment IDs from the FileUploadComponent
   * 
   * @returns Array of attachment IDs
   */
  getUploadedAttachmentIds(): string[] {
    // In a real application, you would get this from the FileUploadComponent
    // using a ViewChild reference or by tracking the uploadComplete events
    return this.attachmentIds;
  }

  /**
   * Check if all uploads are complete
   * Useful for enabling/disabling form submission
   * 
   * @returns True if all uploads are complete (no files in progress)
   */
  areAllUploadsComplete(): boolean {
    return this.uploadStats.inProgress === 0 && this.uploadStats.total > 0;
  }

  /**
   * Check if any uploads have failed
   * 
   * @returns True if any uploads have failed
   */
  hasFailedUploads(): boolean {
    return this.uploadStats.failed > 0;
  }

  /**
   * Reset upload statistics
   * Useful when clearing the form or starting a new upload session
   */
  resetStats(): void {
    this.uploadStats = {
      total: 0,
      successful: 0,
      failed: 0,
      inProgress: 0
    };
    this.attachmentIds = [];
  }
}
