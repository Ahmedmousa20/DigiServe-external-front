import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, ValidationError } from '../../index';

/**
 * Basic Single Upload Example
 * 
 * This example demonstrates the simplest possible file upload implementation.
 * It shows how to:
 * - Configure the component for single file selection
 * - Handle file selection events
 * - Display validation errors
 * - Remove uploaded files
 * 
 * This is a great starting point for understanding the FileUploadComponent basics.
 */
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
  /**
   * Array to store the selected file
   * In manual mode, the parent component manages this array
   */
  selectedFiles: FileUploadItem[] = [];

  /**
   * Store the native File object for manual upload
   * This is the actual file that will be uploaded to the server
   */
  fileToUpload: File | null = null;

  /**
   * Handle file selection event
   * This event is emitted when user selects a valid file
   * 
   * @param files - Array of native File objects that passed validation
   */
  onFilesSelected(files: File[]): void {
    console.log('Files selected:', files);
    
    // In single file mode, we only get one file
    if (files.length > 0) {
      this.fileToUpload = files[0];
      console.log('File ready for upload:', this.fileToUpload.name);
      
      // Here you would typically:
      // 1. Upload the file to your server
      // 2. Update the file status using updateFileStatus()
      // 3. Handle upload progress and errors
      
      // For this basic example, we're just logging the file
      // See the "manual-upload" example for complete upload implementation
    }
  }

  /**
   * Handle validation errors
   * This event is emitted when a file fails validation
   * (e.g., file too large, wrong file type)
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
   * 
   * @param file - The file that was removed
   */
  onFileRemoved(file: FileUploadItem): void {
    console.log('File removed:', file.name);
    
    // Clear the file to upload reference
    this.fileToUpload = null;
    
    // Here you might want to:
    // 1. Cancel any ongoing upload
    // 2. Delete the file from server if already uploaded
    // 3. Update your application state
  }
}
