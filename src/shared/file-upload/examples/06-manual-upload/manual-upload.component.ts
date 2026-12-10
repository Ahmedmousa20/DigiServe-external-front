import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpEventType, HttpEvent } from '@angular/common/http';
import { Observable, Subject, throwError, timer } from 'rxjs';
import { catchError, takeUntil, retry, tap } from 'rxjs/operators';
import { FileUploadComponent, FileUploadItem, FileStatus, ValidationError } from '../../index';

/**
 * Manual Upload Example
 * 
 * This example demonstrates manual upload mode where the parent component
 * has full control over the upload process. It shows how to:
 * - Handle filesSelected event to implement custom upload logic
 * - Create a mock upload service with progress tracking
 * - Use updateFileStatus() to manually update file progress and status
 * - Implement upload cancellation functionality
 * - Add retry logic for failed uploads
 * - Track upload state and provide user feedback
 * 
 * This is ideal for scenarios where you need:
 * - Custom upload endpoints or authentication
 * - Complex upload workflows (e.g., multi-step uploads)
 * - Custom error handling and retry strategies
 * - Integration with existing upload services
 */
@Component({
  selector: 'app-manual-upload',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './manual-upload.component.html',
  styleUrl: './manual-upload.component.scss'
})
export class ManualUploadComponent {
  /**
   * Reference to the FileUploadComponent
   * Used to call updateFileStatus() for progress updates
   */
  @ViewChild(FileUploadComponent) fileUploadComponent!: FileUploadComponent;

  /**
   * Array to store the files being uploaded
   * In manual mode, we manage this array ourselves
   */
  uploadedFiles: FileUploadItem[] = [];

  /**
   * Map to track ongoing upload subscriptions for cancellation
   * Key: file ID, Value: Subject to cancel the upload
   */
  private uploadCancellations = new Map<string, Subject<void>>();

  /**
   * Map to track retry counts for each file
   * Key: file ID, Value: number of retry attempts
   */
  private retryAttempts = new Map<string, number>();

  /**
   * Maximum number of retry attempts for failed uploads
   */
  private readonly MAX_RETRIES = 3;

  /**
   * Mock upload service
   * In a real application, inject your actual upload service here
   */
  private mockUploadService = new MockUploadService();

  /**
   * Handle files selected event
   * This is where we implement our custom upload logic
   * 
   * In manual mode, the component does NOT automatically upload files.
   * Instead, we receive the filesSelected event and handle upload ourselves.
   * 
   * @param files - Array of native File objects that passed validation
   */
  onFilesSelected(files: File[]): void {
    console.log('Files selected for manual upload:', files);

    // For each file, start the upload process
    files.forEach(file => {
      // Find the corresponding FileUploadItem in the uploadedFiles array
      // The component adds files to the array before emitting filesSelected
      const fileItem = this.uploadedFiles.find(f => f.file === file);
      
      if (fileItem) {
        // Start uploading this file
        this.uploadFile(fileItem, file);
      }
    });
  }

  /**
   * Upload a single file with progress tracking
   * 
   * This method demonstrates:
   * - Creating a cancellation subject for this upload
   * - Calling the upload service
   * - Tracking upload progress
   * - Updating file status using updateFileStatus()
   * - Handling success and error cases
   * - Implementing retry logic
   * 
   * @param fileItem - The FileUploadItem to update
   * @param file - The native File object to upload
   */
  private uploadFile(fileItem: FileUploadItem, file: File): void {
    // Create a cancellation subject for this upload
    // This allows us to cancel the upload if needed
    const cancellation$ = new Subject<void>();
    this.uploadCancellations.set(fileItem.id, cancellation$);

    // Initialize retry count for this file
    if (!this.retryAttempts.has(fileItem.id)) {
      this.retryAttempts.set(fileItem.id, 0);
    }

    // Update status to UPLOADING with 0% progress
    // This provides immediate feedback to the user
    this.fileUploadComponent.updateFileStatus(fileItem.id, FileStatus.UPLOADING, 0);

    // Call the mock upload service
    // In a real application, replace this with your actual upload service
    this.mockUploadService.upload(file)
      .pipe(
        // Use takeUntil to allow cancellation
        // When cancellation$ emits, the upload will be cancelled
        takeUntil(cancellation$),
        
        // Add retry logic for failed uploads
        // This will automatically retry up to MAX_RETRIES times
        retry({
          count: this.MAX_RETRIES,
          delay: (error, retryCount) => {
            console.log(`Upload failed for ${file.name}, retry attempt ${retryCount}/${this.MAX_RETRIES}`);
            
            // Update retry count
            this.retryAttempts.set(fileItem.id, retryCount);
            
            // Exponential backoff: wait longer between each retry
            // 1st retry: 1 second, 2nd: 2 seconds, 3rd: 4 seconds
            const delayMs = Math.pow(2, retryCount - 1) * 1000;
            
            // Update status to show retry attempt
            this.fileUploadComponent.updateFileStatus(
              fileItem.id,
              FileStatus.UPLOADING,
              0,
              `Retrying... (${retryCount}/${this.MAX_RETRIES})`
            );
            
            return timer(delayMs);
          }
        }),
        
        // Catch any errors that occur after all retries are exhausted
        catchError(error => {
          console.error(`Upload failed for ${file.name} after ${this.MAX_RETRIES} retries:`, error);
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (event: HttpEvent<any>) => {
          // Handle different types of HTTP events
          if (event.type === HttpEventType.UploadProgress) {
            // Calculate upload progress percentage
            if (event.total) {
              const progress = Math.round(100 * event.loaded / event.total);
              
              // Update file status with progress
              // This will update the progress bar in the UI
              this.fileUploadComponent.updateFileStatus(
                fileItem.id,
                FileStatus.UPLOADING,
                progress
              );
              
            }
          } else if (event.type === HttpEventType.Response) {
            // Upload complete - update status to SUCCESS
            this.fileUploadComponent.updateFileStatus(
              fileItem.id,
              FileStatus.SUCCESS,
              100
            );
            
            console.log(`Upload complete for ${file.name}:`, event.body);
            
            // Clean up cancellation subject
            this.uploadCancellations.delete(fileItem.id);
            this.retryAttempts.delete(fileItem.id);
            
            // Here you would typically:
            // 1. Store the server response (e.g., attachment ID)
            // 2. Update your application state
            // 3. Show a success notification
          }
        },
        error: (error) => {
          // Upload failed after all retries
          const errorMessage = error.error?.message || error.message || 'Upload failed';
          
          // Update file status to ERROR with error message
          this.fileUploadComponent.updateFileStatus(
            fileItem.id,
            FileStatus.ERROR,
            0,
            errorMessage
          );
          
          
          // Clean up
          this.uploadCancellations.delete(fileItem.id);
          
          // Here you would typically:
          // 1. Log the error for debugging
          // 2. Show an error notification to the user
          // 3. Provide a retry button in the UI
        }
      });
  }

  /**
   * Cancel an ongoing upload
   * 
   * This method demonstrates how to cancel an upload in progress.
   * It uses the cancellation subject to stop the upload observable.
   * 
   * @param fileItem - The file to cancel upload for
   */
  cancelUpload(fileItem: FileUploadItem): void {
    const cancellation$ = this.uploadCancellations.get(fileItem.id);
    
    if (cancellation$) {
      // Emit on the cancellation subject to stop the upload
      cancellation$.next();
      cancellation$.complete();
      
      // Update file status to ERROR with cancellation message
      this.fileUploadComponent.updateFileStatus(
        fileItem.id,
        FileStatus.ERROR,
        0,
        'Upload cancelled by user'
      );
      
      // Clean up
      this.uploadCancellations.delete(fileItem.id);
      this.retryAttempts.delete(fileItem.id);
      
    }
  }

  /**
   * Retry a failed upload
   * 
   * This method allows users to manually retry a failed upload.
   * It resets the retry count and starts the upload process again.
   * 
   * @param fileItem - The file to retry upload for
   */
  retryUpload(fileItem: FileUploadItem): void {
    // Reset retry count
    this.retryAttempts.delete(fileItem.id);
    
    // Check if we have the original File object
    if (fileItem.file) {
      
      // Start the upload process again
      this.uploadFile(fileItem, fileItem.file);
    } else {
    }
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
  }

  /**
   * Handle file removal event
   * 
   * When a file is removed, we should:
   * 1. Cancel any ongoing upload for that file
   * 2. Clean up tracking data
   * 
   * @param file - The file that was removed
   */
  onFileRemoved(file: FileUploadItem): void {
    console.log('File removed:', file);
    
    // Cancel upload if in progress
    if (file.status === FileStatus.UPLOADING) {
      this.cancelUpload(file);
    }
    
    // Clean up tracking data
    this.uploadCancellations.delete(file.id);
    this.retryAttempts.delete(file.id);
  }

  /**
   * Check if a file upload can be cancelled
   * 
   * @param file - The file to check
   * @returns True if the upload can be cancelled
   */
  canCancelUpload(file: FileUploadItem): boolean {
    return file.status === FileStatus.UPLOADING && 
           this.uploadCancellations.has(file.id);
  }

  /**
   * Check if a file upload can be retried
   * 
   * @param file - The file to check
   * @returns True if the upload can be retried
   */
  canRetryUpload(file: FileUploadItem): boolean {
    return file.status === FileStatus.ERROR && 
           file.file !== null;
  }

  /**
   * Get retry count for a file
   * 
   * @param file - The file to check
   * @returns Number of retry attempts
   */
  getRetryCount(file: FileUploadItem): number {
    return this.retryAttempts.get(file.id) || 0;
  }
}

/**
 * Mock Upload Service
 * 
 * This simulates a real upload service for demonstration purposes.
 * In a real application, replace this with your actual upload service.
 * 
 * The mock service:
 * - Simulates upload progress over 3 seconds
 * - Has a 30% chance of failure to demonstrate error handling
 * - Returns a mock response on success
 */
class MockUploadService {
  /**
   * Simulate file upload with progress tracking
   * 
   * @param file - The file to upload
   * @returns Observable that emits HttpEvents (progress and response)
   */
  upload(file: File): Observable<HttpEvent<any>> {
    return new Observable(observer => {
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        
        if (progress <= 100) {
          // Emit progress event
          observer.next({
            type: HttpEventType.UploadProgress,
            loaded: progress * file.size / 100,
            total: file.size
          } as any);
        }
        
        if (progress >= 100) {
          clearInterval(interval);
          
          // Simulate random failure (30% chance)
          // This helps demonstrate error handling and retry logic
          if (Math.random() < 0.3) {
            observer.error({
              error: { message: 'Network error: Connection timeout' },
              message: 'Upload failed'
            });
          } else {
            // Emit response event (success)
            observer.next({
              type: HttpEventType.Response,
              body: {
                id: `mock-attachment-${Date.now()}`,
                fileName: file.name,
                url: `https://example.com/files/${file.name}`
              }
            } as any);
            observer.complete();
          }
        }
      }, 300); // Update every 300ms (total 3 seconds for 100%)
      
      // Cleanup function
      return () => {
        clearInterval(interval);
      };
    });
  }
}
