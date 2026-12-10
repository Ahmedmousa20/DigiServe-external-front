import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, ValidationError, ValidationErrorType } from '../../index';

/**
 * Custom Validation Example
 * 
 * This example demonstrates how to implement custom file validation rules.
 * It shows how to:
 * - Restrict file types to specific categories (images only, documents only)
 * - Set custom file size limits for different scenarios
 * - Handle and display validation errors with user-friendly messages
 * - Configure multiple upload zones with different validation rules
 * 
 * This is useful when you need different validation rules for different
 * types of uploads in your application.
 */
@Component({
  selector: 'app-custom-validation',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './custom-validation.component.html',
  styleUrl: './custom-validation.component.scss'
})
export class CustomValidationComponent {
  /**
   * Store uploaded image files
   */
  imageFiles: FileUploadItem[] = [];

  /**
   * Store uploaded document files
   */
  documentFiles: FileUploadItem[] = [];

  /**
   * Store validation error messages for images
   */
  imageValidationError: string = '';

  /**
   * Store validation error messages for documents
   */
  documentValidationError: string = '';

  /**
   * Configuration for images-only upload
   * Accepted types: JPG, JPEG, PNG, GIF
   * Maximum size: 5MB (5242880 bytes)
   */
  readonly imageConfig = {
    acceptedFileTypes: ['.jpg', '.jpeg', '.png', '.gif'],
    maxFileSize: 5242880, // 5MB in bytes
    uploadZoneText: 'Upload Images Only',
    uploadZoneSubText: 'Max 5MB per file. Accepted formats: JPG, PNG, GIF'
  };

  /**
   * Configuration for documents-only upload
   * Accepted types: PDF, DOC, DOCX
   * Maximum size: 10MB (10485760 bytes)
   */
  readonly documentConfig = {
    acceptedFileTypes: ['.pdf', '.doc', '.docx'],
    maxFileSize: 10485760, // 10MB in bytes
    uploadZoneText: 'Upload Documents Only',
    uploadZoneSubText: 'Max 10MB per file. Accepted formats: PDF, DOC, DOCX'
  };

  /**
   * Handle image file selection
   * This event is emitted when user selects valid image files
   * 
   * @param files - Array of native File objects that passed validation
   */
  onImageFilesSelected(files: File[]): void {
    console.log('Image files selected:', files);
    
    // Clear any previous validation errors
    this.imageValidationError = '';
    
    // Here you would typically upload the files to your server
    // For this example, we're just logging the files
    files.forEach(file => {
      console.log(`Selected image: ${file.name} (${this.formatFileSize(file.size)})`);
    });
  }

  /**
   * Handle document file selection
   * This event is emitted when user selects valid document files
   * 
   * @param files - Array of native File objects that passed validation
   */
  onDocumentFilesSelected(files: File[]): void {
    
    // Clear any previous validation errors
    this.documentValidationError = '';
    
    // Here you would typically upload the files to your server
    // For this example, we're just logging the files
    files.forEach(file => {
    });
  }

  /**
   * Handle image validation errors
   * This event is emitted when an image file fails validation
   * 
   * @param error - Validation error details
   */
  onImageValidationError(error: ValidationError): void {
    console.error('Image validation error:', error);
    
    // Create user-friendly error message based on error type
    this.imageValidationError = this.getImageErrorMessage(error);
  }

  /**
   * Handle document validation errors
   * This event is emitted when a document file fails validation
   * 
   * @param error - Validation error details
   */
  onDocumentValidationError(error: ValidationError): void {
    console.error('Document validation error:', error);
    
    // Create user-friendly error message based on error type
    this.documentValidationError = this.getDocumentErrorMessage(error);
  }

  /**
   * Generate user-friendly error message for image validation errors
   * 
   * @param error - Validation error details
   * @returns User-friendly error message
   */
  private getImageErrorMessage(error: ValidationError): string {
    switch (error.type) {
      case ValidationErrorType.FILE_SIZE_EXCEEDED:
        return `Image "${error.fileName}" is too large. Maximum size is 5MB.`;
      
      case ValidationErrorType.INVALID_FILE_TYPE:
        return `"${error.fileName}" is not a valid image format. Please upload JPG, PNG, or GIF files only.`;
      
      case ValidationErrorType.MAX_FILES_EXCEEDED:
        return `You can only upload up to 5 images at a time.`;
      
      default:
        return `Failed to upload "${error.fileName}". Please try again.`;
    }
  }

  /**
   * Generate user-friendly error message for document validation errors
   * 
   * @param error - Validation error details
   * @returns User-friendly error message
   */
  private getDocumentErrorMessage(error: ValidationError): string {
    switch (error.type) {
      case ValidationErrorType.FILE_SIZE_EXCEEDED:
        return `Document "${error.fileName}" is too large. Maximum size is 10MB.`;
      
      case ValidationErrorType.INVALID_FILE_TYPE:
        return `"${error.fileName}" is not a valid document format. Please upload PDF, DOC, or DOCX files only.`;
      
      case ValidationErrorType.MAX_FILES_EXCEEDED:
        return `You can only upload up to 10 documents at a time.`;
      
      default:
        return `Failed to upload "${error.fileName}". Please try again.`;
    }
  }

  /**
   * Format file size in human-readable format
   * 
   * @param bytes - File size in bytes
   * @returns Formatted file size string (e.g., "2.5 MB")
   */
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Handle file removal for images
   * 
   * @param file - The file that was removed
   */
  onImageFileRemoved(file: FileUploadItem): void {
    
    // Clear validation error when file is removed
    this.imageValidationError = '';
  }

  /**
   * Handle file removal for documents
   * 
   * @param file - The file that was removed
   */
  onDocumentFileRemoved(file: FileUploadItem): void {
    
    // Clear validation error when file is removed
    this.documentValidationError = '';
  }
}
